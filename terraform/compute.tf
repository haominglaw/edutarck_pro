# Application Load Balancer
resource "aws_lb" "app_alb" {
  name               = "edutrack-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb_sg.id]
  subnets            = [aws_subnet.public_1.id, aws_subnet.public_2.id]

  tags = { Name = "EduTrack-Public-ALB" }
}

resource "aws_lb_target_group" "app_tg" {
  name        = "edutrack-tg"
  port        = var.app_port
  protocol    = "HTTP"
  target_type = "instance"
  vpc_id      = aws_vpc.edutrack_vpc.id

  health_check {
    enabled             = true
    path                = "/api/health"
    matcher             = "200"
    interval            = 30
    healthy_threshold   = 2
    unhealthy_threshold = 2
  }

  tags = { Name = "EduTrack-App-Target-Group" }
}

# If an ACM certificate is provided, HTTP redirects to HTTPS.
resource "aws_lb_listener" "http_redirect" {
  count             = var.acm_certificate_arn != "" ? 1 : 0
  load_balancer_arn = aws_lb.app_alb.arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type = "redirect"

    redirect {
      port        = "443"
      protocol    = "HTTPS"
      status_code = "HTTP_301"
    }
  }
}

# Fallback listener for testing before the ACM certificate is ready.
resource "aws_lb_listener" "http_forward" {
  count             = var.acm_certificate_arn == "" ? 1 : 0
  load_balancer_arn = aws_lb.app_alb.arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.app_tg.arn
  }
}

resource "aws_lb_listener" "https" {
  count             = var.acm_certificate_arn != "" ? 1 : 0
  load_balancer_arn = aws_lb.app_alb.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-2021-06"
  certificate_arn   = var.acm_certificate_arn

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.app_tg.arn
  }
}

# EC2 Instance (The Web Server)
resource "aws_instance" "edutrack_server" {
  ami           = "ami-051f8a213df8bc089" # Amazon Linux 2023 (us-east-1)
  instance_type = "t2.micro"
  subnet_id     = aws_subnet.private_1.id

  associate_public_ip_address = false
  iam_instance_profile        = var.enable_iam_resources ? aws_iam_instance_profile.ec2_app_profile[0].name : null
  vpc_security_group_ids      = [aws_security_group.app_sg.id]

  metadata_options {
    http_endpoint = "enabled"
    http_tokens   = "required"
  }

  # Deploy the original EduTrack Pro app from GitHub onto a private EC2 instance.
  user_data = <<-EOF
              #!/bin/bash
              set -e

              yum update -y
              curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
              yum install -y nodejs git

              systemctl stop edutrack || true
              rm -rf /var/www/edutrack
              mkdir -p /var/www/edutrack
              git clone ${var.app_repository_url} /var/www/edutrack
              cd /var/www/edutrack

              echo "PORT=${var.app_port}" >> .env
              echo "NODE_ENV=production" >> .env
              echo "JWT_SECRET=edutrack-assignment-secret-change-me" >> .env
              echo "DB_HOST=${aws_db_instance.edutrack_rds.endpoint}" >> .env
              echo "DB_USER=${var.db_username}" >> .env
              echo "DB_NAME=edutrack_pro" >> .env
              echo "S3_BUCKET=${var.enable_s3_resources ? aws_s3_bucket.app_bucket[0].bucket : "disabled-in-learner-lab"}" >> .env

              npm ci
              npm run build

              cat > /etc/systemd/system/edutrack.service <<'SERVICE'
              [Unit]
              Description=EduTrack Pro Node.js App
              After=network.target

              [Service]
              WorkingDirectory=/var/www/edutrack
              EnvironmentFile=/var/www/edutrack/.env
              ExecStart=/usr/bin/npm start
              Restart=always
              User=root

              [Install]
              WantedBy=multi-user.target
              SERVICE

              systemctl daemon-reload
              systemctl enable edutrack
              systemctl start edutrack
              EOF

  tags = { Name = "EduTrack-Private-Web-Server" }
}

# Attach EC2 to Load Balancer
resource "aws_lb_target_group_attachment" "app_tg_attach" {
  target_group_arn = aws_lb_target_group.app_tg.arn
  target_id        = aws_instance.edutrack_server.id
  port             = var.app_port
}
