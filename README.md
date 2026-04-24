# Crumb & Culture

Static one-page bread community site with an artisan visual style.

## Files

- `index.html`: page structure
- `styles.css`: visual design and responsive layout
- `app.js`: recipe submission and community wall rendering
- `deploy.sh`: syncs site artifacts to an S3 bucket
- `bucket-policy.json`: sample public-read policy for a generic S3 website bucket
- `crumbsandculture-policy.json`: public-read policy for the production domain bucket
- `cloudfront-crumbsandculture.json`: CloudFront distribution config used for HTTPS
- `route53-crumbsandculture-acm-validation.json`: Route 53 change set for ACM DNS validation
- `route53-crumbsandculture-apex.json`: Route 53 alias to the S3 website endpoint
- `route53-crumbsandculture-cloudfront.json`: Route 53 alias to the CloudFront distribution

## Local preview

Open `index.html` directly in a browser, or run:

```bash
python3 -m http.server 8000
```

## S3 deployment

```bash
chmod +x deploy.sh
./deploy.sh YOUR_BUCKET_NAME us-east-1
```

For static website hosting, ensure the target bucket is configured for website hosting and public access according to your AWS policy.

## Manual deployment steps

1. Create a bucket if needed:

```bash
aws s3 mb s3://YOUR_BUCKET_NAME --region us-east-1
```

2. Enable static website hosting:

```bash
aws s3 website s3://YOUR_BUCKET_NAME --index-document index.html --region us-east-1
```

3. Upload the site:

```bash
./deploy.sh YOUR_BUCKET_NAME us-east-1
```

4. If you want public viewing, allow public reads:

```bash
aws s3api put-public-access-block \
  --bucket YOUR_BUCKET_NAME \
  --public-access-block-configuration BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false

aws s3api put-bucket-policy \
  --bucket YOUR_BUCKET_NAME \
  --policy file://bucket-policy.json
```

Website URL format:

```text
http://YOUR_BUCKET_NAME.s3-website-us-east-1.amazonaws.com
```

## Custom domain and HTTPS

For an apex domain like `crumbsandculture.com`, the S3 website bucket must match the domain name.

### 1. Create the domain bucket

```bash
aws s3 mb s3://crumbsandculture.com --region us-east-1
aws s3 website s3://crumbsandculture.com --index-document index.html --region us-east-1
./deploy.sh crumbsandculture.com us-east-1
```

### 2. Allow public website reads

```bash
aws s3api put-public-access-block \
  --bucket crumbsandculture.com \
  --public-access-block-configuration BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false

aws s3api put-bucket-policy \
  --bucket crumbsandculture.com \
  --policy file://crumbsandculture-policy.json
```

### 3. Point Route 53 to the S3 website endpoint

Hosted zone used in this project:

```text
Z0590184LL9HAASG1FW2
```

Apply the Route 53 alias change:

```bash
aws route53 change-resource-record-sets \
  --hosted-zone-id Z0590184LL9HAASG1FW2 \
  --change-batch file://route53-crumbsandculture-apex.json
```

This serves the site at:

```text
http://crumbsandculture.com
```

### 4. Add HTTPS with ACM and CloudFront

Request a certificate in `us-east-1`:

```bash
aws acm request-certificate \
  --domain-name crumbsandculture.com \
  --validation-method DNS \
  --key-algorithm RSA_2048 \
  --region us-east-1
```

Describe the certificate and note the DNS validation CNAME:

```bash
aws acm describe-certificate \
  --certificate-arn YOUR_CERTIFICATE_ARN \
  --region us-east-1
```

Create the validation record in Route 53:

```bash
aws route53 change-resource-record-sets \
  --hosted-zone-id Z0590184LL9HAASG1FW2 \
  --change-batch file://route53-crumbsandculture-acm-validation.json
```

Wait until the certificate status is `ISSUED`, then create the CloudFront distribution:

```bash
aws cloudfront create-distribution \
  --cli-input-json file://cloudfront-crumbsandculture.json
```

Finally, repoint the apex domain from S3 to CloudFront:

```bash
aws route53 change-resource-record-sets \
  --hosted-zone-id Z0590184LL9HAASG1FW2 \
  --change-batch file://route53-crumbsandculture-cloudfront.json
```

Expected URLs:

```text
http://crumbsandculture.com
https://crumbsandculture.com
```

### Current production resources

```text
Hosted zone: Z0590184LL9HAASG1FW2
Domain bucket: crumbsandculture.com
Legacy artifact bucket: crumb-and-culture-174751187685-20260422
Certificate ARN: arn:aws:acm:us-east-1:174751187685:certificate/aeaac732-1d7d-4651-8557-2c9fd5aedfa7
CloudFront distribution ID: ELYLYPJME0VBK
CloudFront domain: d3du422l0ni575.cloudfront.net
```

## Cleanup steps

Remove one uploaded file:

```bash
aws s3 rm s3://YOUR_BUCKET_NAME/path/to/file
```

Remove all site artifacts from the bucket:

```bash
aws s3 rm s3://YOUR_BUCKET_NAME --recursive
```

Delete the bucket after it is empty:

```bash
aws s3 rb s3://YOUR_BUCKET_NAME
```

Delete the legacy artifact bucket used in this session:

```bash
aws s3 rm s3://crumb-and-culture-174751187685-20260422 --recursive
aws s3 rb s3://crumb-and-culture-174751187685-20260422
```

Delete the production domain bucket after removing DNS or CloudFront dependencies:

```bash
aws s3 rm s3://crumbsandculture.com --recursive
aws s3 rb s3://crumbsandculture.com
```

Delete the Route 53 validation and alias records by changing the Route 53 JSON files from `UPSERT` to `DELETE`, then run:

```bash
aws route53 change-resource-record-sets \
  --hosted-zone-id Z0590184LL9HAASG1FW2 \
  --change-batch file://YOUR_DELETE_CHANGESET.json
```

Disable and delete the CloudFront distribution:

1. Get the current config and ETag:

```bash
aws cloudfront get-distribution-config --id ELYLYPJME0VBK
```

2. Update the config to set `"Enabled": false`, then submit it:

```bash
aws cloudfront update-distribution \
  --id ELYLYPJME0VBK \
  --if-match YOUR_ETAG \
  --distribution-config file://YOUR_DISABLED_DISTRIBUTION_CONFIG.json
```

3. After the distribution status is fully deployed in the disabled state, delete it:

```bash
aws cloudfront delete-distribution \
  --id ELYLYPJME0VBK \
  --if-match YOUR_ETAG
```

Delete the ACM certificate after CloudFront no longer uses it:

```bash
aws acm delete-certificate \
  --certificate-arn arn:aws:acm:us-east-1:174751187685:certificate/aeaac732-1d7d-4651-8557-2c9fd5aedfa7 \
  --region us-east-1
```
