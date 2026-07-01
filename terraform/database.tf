resource "aws_db_subnet_group" "db_subnet_group" {
  name       = "edutrack-db-subnet-group"
  subnet_ids = [aws_subnet.private_1.id, aws_subnet.private_2.id]

  tags = { Name = "EduTrack-Private-DB-Subnet-Group" }
}

resource "aws_db_instance" "edutrack_rds" {
  allocated_storage       = 20
  max_allocated_storage   = 100
  engine                  = "mysql"
  engine_version          = "8.0"
  instance_class          = "db.t3.micro"
  db_name                 = "edutrack_pro"
  username                = var.db_username
  password                = var.db_password
  parameter_group_name    = "default.mysql8.0"
  publicly_accessible     = false
  skip_final_snapshot     = true
  backup_retention_period = 7

  vpc_security_group_ids = [aws_security_group.db_sg.id]
  db_subnet_group_name   = aws_db_subnet_group.db_subnet_group.name

  storage_encrypted = true

  tags = { Name = "EduTrack-Encrypted-Private-RDS" }
}
