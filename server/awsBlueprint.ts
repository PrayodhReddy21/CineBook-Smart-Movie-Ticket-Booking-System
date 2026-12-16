import type { AwsBlueprintFile } from '../src/types.ts';

export const AWS_BLUEPRINT_FILES: AwsBlueprintFile[] = [
  {
    id: 'app-py',
    filename: 'app.py',
    title: 'Flask + Boto3 Application Server',
    summary: 'Core Flask application connecting to DynamoDB tables (Users, Movies, Bookings) and publishing ticket confirmations via Amazon SNS using the EC2 IAM instance role.',
    language: 'python',
    content: `import os
import uuid
from datetime import datetime, timezone
from decimal import Decimal

import boto3
from boto3.dynamodb.conditions import Key
from flask import Flask, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)

AWS_REGION = os.environ.get("AWS_REGION", "us-east-1")
SNS_TOPIC_ARN = os.environ["SNS_TOPIC_ARN"]

# Uses EC2 Instance Profile IAM Role automatically (no hardcoded AWS keys)
dynamodb = boto3.resource("dynamodb", region_name=AWS_REGION)
sns = boto3.client("sns", region_name=AWS_REGION)

users_table = dynamodb.Table("MovieMagicUsers")
movies_table = dynamodb.Table("MovieMagicMovies")
bookings_table = dynamodb.Table("MovieMagicBookings")


@app.post("/api/register")
def register():
    payload = request.get_json(force=True)
    email = payload["email"].strip().lower()
    user_id = f"usr_{uuid.uuid4().hex[:12]}"
    users_table.put_item(
        Item={
            "user_id": user_id,
            "email": email,
            "name": payload["name"].strip(),
            "password_hash": generate_password_hash(payload["password"]),
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
        ConditionExpression="attribute_not_exists(email)",
    )
    return jsonify({"user_id": user_id, "email": email}), 201


@app.get("/api/movies")
def search_movies():
    location = request.args.get("location", "").strip()
    genre = request.args.get("genre", "").strip()
    response = movies_table.scan()
    items = response.get("Items", [])
    if location:
        items = [m for m in items if location.lower() in m.get("location", "").lower()]
    if genre:
        items = [m for m in items if genre.lower() == m.get("genre", "").lower()]
    return jsonify(items)


@app.post("/api/bookings")
def create_booking():
    payload = request.get_json(force=True)
    booking_id = f"MM-{uuid.uuid4().hex[:6].upper()}"
    seats = payload["seats"]

    bookings_table.put_item(
        Item={
            "booking_id": booking_id,
            "user_id": payload["user_id"],
            "movie_id": payload["movie_id"],
            "showtime_id": payload["showtime_id"],
            "seats": seats,
            "total_amount": Decimal(str(payload["total_amount"])),
            "status": "CONFIRMED",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )

    sns.publish(
        TopicArn=SNS_TOPIC_ARN,
        Subject=f"Movie Magic Confirmation #{booking_id}",
        Message=(
            f"Booking Confirmed: {booking_id}\\n"
            f"Movie: {payload['movie_title']}\\n"
            f"Theater: {payload['theater_name']}\\n"
            f"Seats: {', '.join(seats)}\\n"
            f"Total: \${payload['total_amount']:.2f}"
        ),
    )
    return jsonify({"booking_id": booking_id, "status": "CONFIRMED"}), 201
`,
  },
  {
    id: 'dynamodb-setup',
    filename: 'dynamodb_setup.py',
    title: 'DynamoDB Tables & SNS Topic Setup',
    summary: 'Provisioning script to create MovieMagicUsers, MovieMagicMovies, and MovieMagicBookings tables plus the SNS email notification topic.',
    language: 'python',
    content: `import boto3

dynamodb = boto3.client("dynamodb", region_name="us-east-1")
sns = boto3.client("sns", region_name="us-east-1")

# 1. Users Table
dynamodb.create_table(
    TableName="MovieMagicUsers",
    KeySchema=[{"AttributeName": "email", "KeyType": "HASH"}],
    AttributeDefinitions=[{"AttributeName": "email", "AttributeType": "S"}],
    BillingMode="PAY_PER_REQUEST",
)

# 2. Movies Table
dynamodb.create_table(
    TableName="MovieMagicMovies",
    KeySchema=[{"AttributeName": "movie_id", "KeyType": "HASH"}],
    AttributeDefinitions=[{"AttributeName": "movie_id", "AttributeType": "S"}],
    BillingMode="PAY_PER_REQUEST",
)

# 3. Bookings Table with User Index
dynamodb.create_table(
    TableName="MovieMagicBookings",
    KeySchema=[{"AttributeName": "booking_id", "KeyType": "HASH"}],
    AttributeDefinitions=[
        {"AttributeName": "booking_id", "AttributeType": "S"},
        {"AttributeName": "user_id", "AttributeType": "S"},
    ],
    GlobalSecondaryIndexes=[
        {
            "IndexName": "UserBookingsIndex",
            "KeySchema": [{"AttributeName": "user_id", "KeyType": "HASH"}],
            "Projection": {"ProjectionType": "ALL"},
        }
    ],
    BillingMode="PAY_PER_REQUEST",
)

# 4. Create Amazon SNS Topic for Booking Confirmations
topic = sns.create_topic(Name="MovieMagicConfirmations")
print("Created SNS Topic ARN:", topic["TopicArn"])
`,
  },
  {
    id: 'iam-policy',
    filename: 'iam_role_policy.json',
    title: 'Least-Privilege EC2 IAM Role Policy',
    summary: 'Attach this inline policy to an EC2 IAM Role so the Flask app accesses only MovieMagic DynamoDB tables and the confirmation SNS topic.',
    language: 'json',
    content: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "MovieMagicDynamoDBAccess",
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:Query",
        "dynamodb:Scan"
      ],
      "Resource": [
        "arn:aws:dynamodb:us-east-1:ACCOUNT_ID:table/MovieMagicUsers",
        "arn:aws:dynamodb:us-east-1:ACCOUNT_ID:table/MovieMagicMovies",
        "arn:aws:dynamodb:us-east-1:ACCOUNT_ID:table/MovieMagicBookings",
        "arn:aws:dynamodb:us-east-1:ACCOUNT_ID:table/MovieMagicBookings/index/UserBookingsIndex"
      ]
    },
    {
      "Sid": "MovieMagicSNSPublish",
      "Effect": "Allow",
      "Action": [
        "sns:Publish"
      ],
      "Resource": "arn:aws:sns:us-east-1:ACCOUNT_ID:MovieMagicConfirmations"
    }
  ]
}
`,
  },
  {
    id: 'gunicorn-nginx',
    filename: 'gunicorn_nginx.conf',
    title: 'Gunicorn Systemd & Nginx Reverse Proxy',
    summary: 'Production EC2 process supervision with Gunicorn workers and Nginx reverse proxy listening on port 80.',
    language: 'nginx',
    content: `# /etc/systemd/system/moviemagic.service
[Unit]
Description=Gunicorn instance to serve Movie Magic Flask app
After=network.target

[Service]
User=ubuntu
Group=www-data
WorkingDirectory=/home/ubuntu/movie-magic
Environment="PATH=/home/ubuntu/movie-magic/venv/bin"
Environment="AWS_REGION=us-east-1"
Environment="SNS_TOPIC_ARN=arn:aws:sns:us-east-1:ACCOUNT_ID:MovieMagicConfirmations"
ExecStart=/home/ubuntu/movie-magic/venv/bin/gunicorn --workers 3 --bind unix:moviemagic.sock -m 007 app:app

[Install]
WantedBy=multi-user.target

# ---------------------------------------------------------
# /etc/nginx/sites-available/moviemagic
server {
    listen 80;
    server_name _;

    location / {
        include proxy_params;
        proxy_pass http://unix:/home/ubuntu/movie-magic/moviemagic.sock;
    }
}
`,
  },
];
