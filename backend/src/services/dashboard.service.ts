import {
    Types,
} from "mongoose";

import {
    Note,
} from "../models/Note.js";
import {
    StoredFile,
} from "../models/StoredFile.js";
import {
    User,
} from "../models/User.js";
import type {
    DashboardData,
} from "../types/dashboard.js";
import {
    toPublicFile,
} from "../types/file.js";
import {
    toPublicNote,
} from "../types/note.js";
import {
    ApiError,
} from "../utils/ApiError.js";

const RECENT_ITEMS_LIMIT = 5;

interface StorageAggregate {
    _id: null;
    totalBytes: number;
}

export async function getDashboardData(
    userId: string,
): Promise<DashboardData> {
    const objectUserId =
        new Types.ObjectId(userId);

    const [
        user,
        notesCount,
        filesCount,
        storageResult,
        recentNotes,
        recentFiles,
    ] = await Promise.all([
        User.findById(userId)
            .select("storageLimitBytes")
            .lean(),

        Note.countDocuments({
            userId: objectUserId,
        }),

        StoredFile.countDocuments({
            userId: objectUserId,
        }),

        StoredFile.aggregate<StorageAggregate>([
            {
                $match: {
                    userId: objectUserId,
                },
            },
            {
                $group: {
                    _id: null,
                    totalBytes: {
                        $sum: "$sizeBytes",
                    },
                },
            },
        ]),

        Note.find({
            userId: objectUserId,
        })
            .sort({
                updatedAt: -1,
                _id: -1,
            })
            .limit(RECENT_ITEMS_LIMIT)
            .lean(),

        StoredFile.find({
            userId: objectUserId,
        })
            .sort({
                createdAt: -1,
                _id: -1,
            })
            .limit(RECENT_ITEMS_LIMIT)
            .lean(),
    ]);

    if (!user) {
        throw new ApiError(
            401,
            "The current user no longer exists",
        );
    }

    const storageUsedBytes =
        storageResult[0]?.totalBytes ?? 0;

    const storageLimitBytes =
        user.storageLimitBytes;

    const storageRemainingBytes =
        Math.max(
            storageLimitBytes -
            storageUsedBytes,
            0,
        );

    const storageUsagePercentage =
        storageLimitBytes > 0
            ? Math.min(
                (
                    storageUsedBytes /
                    storageLimitBytes
                ) * 100,
                100,
            )
            : 0;

    return {
        summary: {
            notesCount,
            filesCount,
            storageUsedBytes,
            storageLimitBytes,
            storageRemainingBytes,
            storageUsagePercentage:
                Number(
                    storageUsagePercentage
                        .toFixed(2),
                ),
        },

        recentNotes:
            recentNotes.map(
                toPublicNote,
            ),

        recentFiles:
            recentFiles.map(
                toPublicFile,
            ),
    };
}