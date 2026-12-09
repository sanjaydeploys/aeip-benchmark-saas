resource "aws_s3_bucket" "bucket" {
  for_each = var.buckets
  bucket   = each.value.name
  acl      = "private"
  force_destroy = each.value.force_destroy
  tags = merge({
    Name = each.value.name
  }, var.common_tags)
}

resource "aws_s3_bucket_versioning" "versioning" {
  for_each = var.buckets
  bucket   = aws_s3_bucket.bucket[each.key].id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "sse" {
  for_each = var.buckets
  bucket   = aws_s3_bucket.bucket[each.key].id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = var.kms_key_id
    }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "lifecycle" {
  for_each = var.buckets
  bucket   = aws_s3_bucket.bucket[each.key].id
  rule {
    id      = "expire"
    enabled = true
    expiration {
      days = each.value.expiration_days
    }
    noncurrent_version_expiration {
      days = each.value.noncurrent_expiration_days
    }
  }
}

variable "buckets" {
  description = "Map of bucket configurations"
  type = map(object({
    name                       = string
    force_destroy              = bool
    expiration_days            = number
    noncurrent_expiration_days = number
  }))
}

variable "kms_key_id" { type = string }
variable "common_tags" { type = map(string); default = {} }
