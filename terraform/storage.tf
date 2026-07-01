# Encrypted S3 bucket for application assets, logs, or deployment artifacts.
resource "aws_s3_bucket" "app_bucket" {
  count = var.enable_s3_resources ? 1 : 0

  bucket = "${var.project_name}-secure-storage-${data.aws_caller_identity.current.account_id}"

  tags = { Name = "EduTrack-Encrypted-S3" }
}

resource "aws_s3_bucket_public_access_block" "app_bucket" {
  count = var.enable_s3_resources ? 1 : 0

  bucket = aws_s3_bucket.app_bucket[0].id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "app_bucket" {
  count = var.enable_s3_resources ? 1 : 0

  bucket = aws_s3_bucket.app_bucket[0].id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_versioning" "app_bucket" {
  count = var.enable_s3_resources ? 1 : 0

  bucket = aws_s3_bucket.app_bucket[0].id

  versioning_configuration {
    status = "Enabled"
  }
}
