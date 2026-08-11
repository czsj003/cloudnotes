import {
    S3Client,
} from "@aws-sdk/client-s3";

import { env } from "./env.js";
import { ApiError } from "../utils/ApiError.js";

export interface S3Configuration {
    region: string;
    bucketName: string;
}

let s3Client: S3Client | undefined;

export function getS3Configuration():
    S3Configuration {
    if (
        !env.AWS_REGION ||
        !env.AWS_S3_BUCKET_NAME
    ) {
        throw new ApiError(
            503,
            "File storage is not configured",
        );
    }

    return {
        region: env.AWS_REGION,
        bucketName:
            env.AWS_S3_BUCKET_NAME,
    };
}

export function getS3Client(): S3Client {
    if (!s3Client) {
        const configuration =
            getS3Configuration();

        s3Client = new S3Client({
            region:
                configuration.region,
        });
    }

    return s3Client;
}