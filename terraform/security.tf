# Load Balancer Security Group
resource "aws_security_group" "alb_sg" {
  name        = "edutrack-alb-sg"
  description = "Allow public HTTP and HTTPS traffic to the Application Load Balancer"
  vpc_id      = aws_vpc.edutrack_vpc.id

  ingress {
    description = "HTTP redirect or fallback access"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS web application access"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    description = "Forward traffic from ALB to private EC2 targets"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "EduTrack-ALB-SG" }
}

# Application Security Group
resource "aws_security_group" "app_sg" {
  name        = "edutrack-app-sg"
  description = "Allow application traffic only from the ALB"
  vpc_id      = aws_vpc.edutrack_vpc.id

  ingress {
    description     = "Node.js app traffic from ALB only"
    from_port       = var.app_port
    to_port         = var.app_port
    protocol        = "tcp"
    security_groups = [aws_security_group.alb_sg.id]
  }

  egress {
    description = "Allow outbound package updates and AWS service calls"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "EduTrack-App-SG-Private" }
}

# Database Security Group
resource "aws_security_group" "db_sg" {
  name        = "edutrack-db-sg"
  description = "Allow MySQL traffic only from private application servers"
  vpc_id      = aws_vpc.edutrack_vpc.id

  ingress {
    description     = "MySQL from app security group only"
    from_port       = 3306
    to_port         = 3306
    protocol        = "tcp"
    security_groups = [aws_security_group.app_sg.id]
  }

  egress {
    description = "Default database egress"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = { Name = "EduTrack-DB-SG-Private" }
}
