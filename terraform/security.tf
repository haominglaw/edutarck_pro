# Application Security Group
resource "aws_security_group" "app_sg" {
  name        = "edutrack-app-sg"
  description = "Allow inbound web traffic"
  vpc_id      = aws_vpc.edutrack_vpc.id

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 3000
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"] # In production, restrict this to the Load Balancer SG
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Database Security Group 
resource "aws_security_group" "db_sg" {
  name        = "edutrack-db-sg"
  description = "Allow MySQL traffic"
  vpc_id      = aws_vpc.edutrack_vpc.id

  ingress {
    from_port       = 3306
    to_port         = 3306
    protocol        = "tcp"
    security_groups = [aws_security_group.app_sg.id]
  }

  # TEMPORARY: Allow your local machine to connect for initialization
  ingress {
    from_port   = 3306
    to_port     = 3306
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # ADD THIS BLOCK to stop the AuthFailure error
  lifecycle {
    ignore_changes = [ingress, egress, description, name]
  }
}
