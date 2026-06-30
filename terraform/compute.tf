# Load Balancer Security Group (Allows public web traffic)
resource "aws_security_group" "alb_sg" {
  name        = "edutrack-alb-sg"
  description = "Allow inbound HTTP/HTTPS to ALB"
  vpc_id      = aws_vpc.edutrack_vpc.id

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Application Load Balancer
resource "aws_lb" "app_alb" {
  name               = "edutrack-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb_sg.id]
  subnets            = [aws_subnet.public_1.id, aws_subnet.public_2.id] # ALB spans AZs
}

resource "aws_lb_target_group" "app_tg" {
  name     = "edutrack-tg"
  port     = 3000
  protocol = "HTTP"
  vpc_id   = aws_vpc.edutrack_vpc.id
}

# EC2 Instance (The Web Server)
resource "aws_instance" "edutrack_server" {
  ami           = "ami-051f8a213df8bc089" # Amazon Linux 2023 (us-east-1)
  instance_type = "t2.micro"
  subnet_id     = aws_subnet.public_1.id
  
  # Lock the server down to only accept traffic from the Load Balancer
  vpc_security_group_ids = [aws_security_group.app_sg.id]

  # Startup Script to install Node.js and start the app
  user_data = <<-EOF
              #!/bin/bash
              yum update -y
              curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
              yum install -y nodejs git

              # Set up application directory
              mkdir -p /var/www/edutrack
              cd /var/www/edutrack

              # Note: You will need to clone your GitHub repo here once uploaded
              # git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO.git .
              
              # Add environment variables
              echo "DB_HOST=${aws_db_instance.edutrack_rds.endpoint}" >> .env
              echo "DB_USER=admin" >> .env
              echo "DB_PASSWORD=SecurePassword123!" >> .env
              echo "DB_NAME=edutrack_pro" >> .env

              # Install dependencies and start
              # npm install
              # npm run build
              # npm start &
              EOF

  tags = { Name = "EduTrack-Web-Server" }
}

# Attach EC2 to Load Balancer
resource "aws_lb_target_group_attachment" "app_tg_attach" {
  target_group_arn = aws_lb_target_group.app_tg.arn
  target_id        = aws_instance.edutrack_server.id
  port             = 3000
}

# Output the Load Balancer URL
output "website_url" {
  value = aws_lb.app_alb.dns_name
}