resource "aws_db_subnet_group" "db_subnet_group" {
  name       = "edutrack-db-subnet-group"
  subnet_ids = [aws_subnet.private_1.id, aws_subnet.private_2.id]
}

resource "aws_db_instance" "edutrack_rds" {
  allocated_storage      = 20
  engine                 = "mysql"
  engine_version         = "8.0"
  instance_class         = "db.t3.micro"
  db_name                = "edutrack_pro"
  username               = "admin"
  password               = "SecurePassword123!" # In production, use AWS Secrets Manager
  parameter_group_name   = "default.mysql8.0"
  skip_final_snapshot    = true
  
  vpc_security_group_ids = [aws_security_group.db_sg.id]
  db_subnet_group_name   = aws_db_subnet_group.db_subnet_group.name

  storage_encrypted      = true # Requirement: Encryption at rest
}

output "rds_endpoint" {
  value = aws_db_instance.edutrack_rds.endpoint
}