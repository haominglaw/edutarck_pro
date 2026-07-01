data "aws_caller_identity" "current" {}

data "aws_iam_policy_document" "ec2_assume_role" {
  statement {
    effect = "Allow"

    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }

    actions = ["sts:AssumeRole"]
  }
}

resource "aws_iam_role" "ec2_app_role" {
  count = var.enable_iam_resources ? 1 : 0

  name               = "edutrack-ec2-app-role"
  description        = "Least-privilege role for the EduTrack private web server."
  assume_role_policy = data.aws_iam_policy_document.ec2_assume_role.json

  tags = { Name = "EduTrack-EC2-Least-Privilege-Role" }
}

data "aws_iam_policy_document" "ec2_s3_read_only" {
  count = var.enable_iam_resources && var.enable_s3_resources ? 1 : 0

  statement {
    sid    = "ReadOnlyAccessToEduTrackBucket"
    effect = "Allow"

    actions = [
      "s3:GetObject",
      "s3:ListBucket"
    ]

    resources = [
      aws_s3_bucket.app_bucket[0].arn,
      "${aws_s3_bucket.app_bucket[0].arn}/*"
    ]
  }
}

resource "aws_iam_policy" "ec2_s3_read_only" {
  count = var.enable_iam_resources && var.enable_s3_resources ? 1 : 0

  name        = "edutrack-ec2-s3-read-only"
  description = "Allows the EC2 web server to read only the EduTrack encrypted S3 bucket."
  policy      = data.aws_iam_policy_document.ec2_s3_read_only[0].json
}

resource "aws_iam_role_policy_attachment" "ec2_s3_read_only" {
  count = var.enable_iam_resources && var.enable_s3_resources ? 1 : 0

  role       = aws_iam_role.ec2_app_role[0].name
  policy_arn = aws_iam_policy.ec2_s3_read_only[0].arn
}

resource "aws_iam_instance_profile" "ec2_app_profile" {
  count = var.enable_iam_resources ? 1 : 0

  name = "edutrack-ec2-app-profile"
  role = aws_iam_role.ec2_app_role[0].name
}
