resource "aws_vpc" "edutrack_vpc" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_support   = true
  enable_dns_hostnames = true
  tags = { Name = "EduTrack-VPC" }
}

# Public Subnets (For Load Balancer)
resource "aws_subnet" "public_1" {
  vpc_id                  = aws_vpc.edutrack_vpc.id
  cidr_block              = "10.0.1.0/24"
  availability_zone       = "us-east-1a" # Adjust to your AWS region
  map_public_ip_on_launch = true
  tags = { Name = "EduTrack-Public-Subnet-1" }
}

# Private Subnets (For RDS and App)
resource "aws_subnet" "private_1" {
  vpc_id            = aws_vpc.edutrack_vpc.id
  cidr_block        = "10.0.3.0/24"
  availability_zone = "us-east-1a"
  tags = { Name = "EduTrack-Private-Subnet-1" }
}

resource "aws_subnet" "private_2" {
  vpc_id            = aws_vpc.edutrack_vpc.id
  cidr_block        = "10.0.4.0/24"
  availability_zone = "us-east-1b"
  tags = { Name = "EduTrack-Private-Subnet-2" }
}

# Second Public Subnet for the Load Balancer
resource "aws_subnet" "public_2" {
  vpc_id                  = aws_vpc.edutrack_vpc.id
  cidr_block              = "10.0.2.0/24"
  availability_zone       = "us-east-1b" 
  map_public_ip_on_launch = true
  tags = { Name = "EduTrack-Public-Subnet-2" }
}

# Internet Gateway
resource "aws_internet_gateway" "edutrack_igw" {
  vpc_id = aws_vpc.edutrack_vpc.id
  tags   = { Name = "EduTrack-IGW" }
}

# Public Route Table
resource "aws_route_table" "public_rt" {
  vpc_id = aws_vpc.edutrack_vpc.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.edutrack_igw.id
  }

  tags = { Name = "EduTrack-Public-RT" }
}

# Associate Public Subnets with the Route Table
resource "aws_route_table_association" "public_1_assoc" {
  subnet_id      = aws_subnet.public_1.id
  route_table_id = aws_route_table.public_rt.id
}

resource "aws_route_table_association" "public_2_assoc" {
  subnet_id      = aws_subnet.public_2.id
  route_table_id = aws_route_table.public_rt.id
}