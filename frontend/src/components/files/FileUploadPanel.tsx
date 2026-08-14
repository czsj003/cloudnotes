import {
    zodResolver,
} from "@hookform/resolvers/zod";
import {
    UploadCloud,
} from "lucide-react";
import {
    useRef,
    useState,
} from "react";
import {
    useForm,
} from "react-hook-form";

import {
    uploadFileRequest,
} from "../../api/filesApi";
import {
    getApiErrorMessage,
} from "../../utils/getApiErrorMessage";
import {
    parseTags,
} from "../../utils/parseTags";
import {
    fileMetadataSchema,
    type FileMetadataFormValues,
} from "./fileMetadataSchema";

const MAX_FILE_SIZE =
    10 * 1024 * 1024;

const ACCEPTED_FILES = [
    ".pdf",
    ".jpg",
    ".jpeg",
    ".png",
    ".txt",
    ".md",
    ".doc",
    ".docx",
].join(",");

interface FileUploadPanelProps {
    onUploaded: () => void;
}

export function FileUploadPanel({
    onUploaded,
}: FileUploadPanelProps) {
    const fileInputRef =
        useRef<HTMLInputElement | null>(
            null,
        );

    const [
        selectedFile,
        setSelectedFile,
    ] = useState<File | null>(null);

    const [
        fileError,
        setFileError,
    ] = useState<string | null>(
        null,
    );

    const [
        apiError,
        setApiError,
    ] = useState<string | null>(
        null,
    );

    const [
        uploadProgress,
        setUploadProgress,
    ] = useState(0);

    const {
        register,
        handleSubmit,
        reset,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm<FileMetadataFormValues>({
        resolver:
            zodResolver(
                fileMetadataSchema,
            ),

        defaultValues: {
            tags: "",
            description: "",
        },
    });

    const onFileChange = (
        event:
            React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file =
            event.target.files?.[0] ??
            null;

        setFileError(null);
        setApiError(null);

        if (!file) {
            setSelectedFile(null);
            return;
        }

        if (
            file.size >
            MAX_FILE_SIZE
        ) {
            setSelectedFile(null);

            setFileError(
                "File cannot exceed 10 MB",
            );

            event.target.value = "";
            return;
        }

        if (file.size === 0) {
            setSelectedFile(null);

            setFileError(
                "File cannot be empty",
            );

            event.target.value = "";
            return;
        }

        setSelectedFile(file);
    };

    const onSubmit = async (
        values:
            FileMetadataFormValues,
    ) => {
        if (!selectedFile) {
            setFileError(
                "Choose a file to upload",
            );

            return;
        }

        setFileError(null);
        setApiError(null);
        setUploadProgress(0);

        try {
            await uploadFileRequest(
                {
                    file:
                        selectedFile,

                    tags:
                        parseTags(
                            values.tags,
                        ),

                    description:
                        values.description
                            .trim(),
                },
                setUploadProgress,
            );

            reset();

            setSelectedFile(null);
            setUploadProgress(0);

            if (
                fileInputRef.current
            ) {
                fileInputRef.current
                    .value = "";
            }

            onUploaded();
        } catch (error) {
            setApiError(
                getApiErrorMessage(
                    error,
                    "Unable to upload file",
                ),
            );
        }
    };

    return (
        <section className="file-upload-panel">
            <p className="eyebrow">
                New file
            </p>

            <h2>Upload to File Vault</h2>

            {apiError && (
                <div
                    className="form-alert"
                    role="alert"
                >
                    {apiError}
                </div>
            )}

            <form
                onSubmit={
                    handleSubmit(
                        onSubmit,
                    )
                }
            >
                <div className="form-field">
                    <label htmlFor="vault-file">
                        File
                    </label>

                    <label
                        className="file-picker"
                        htmlFor="vault-file"
                    >
                        <UploadCloud
                            size={28}
                            aria-hidden="true"
                        />

                        <span>
                            {selectedFile
                                ? selectedFile
                                    .name
                                : "Choose a file"}
                        </span>

                        <small>
                            PDF, images, text,
                            Markdown or Word.
                            Maximum 10 MB.
                        </small>
                    </label>

                    <input
                        ref={fileInputRef}
                        id="vault-file"
                        className="visually-hidden-file"
                        type="file"
                        accept={ACCEPTED_FILES}
                        disabled={isSubmitting}
                        onChange={
                            onFileChange
                        }
                    />

                    {fileError && (
                        <p
                            className="field-error"
                            role="alert"
                        >
                            {fileError}
                        </p>
                    )}
                </div>

                <div className="form-field">
                    <label htmlFor="upload-tags">
                        Tags
                    </label>

                    <input
                        id="upload-tags"
                        type="text"
                        placeholder="project, resume, important"
                        aria-invalid={
                            errors.tags
                                ? "true"
                                : "false"
                        }
                        {...register("tags")}
                    />

                    {errors.tags && (
                        <p className="field-error">
                            {
                                errors.tags
                                    .message
                            }
                        </p>
                    )}

                    <p className="field-hint">
                        Separate tags with commas.
                    </p>
                </div>

                <div className="form-field">
                    <label htmlFor="upload-description">
                        Description
                    </label>

                    <textarea
                        id="upload-description"
                        rows={4}
                        placeholder="What is this file for?"
                        aria-invalid={
                            errors.description
                                ? "true"
                                : "false"
                        }
                        {...register(
                            "description",
                        )}
                    />

                    {errors.description && (
                        <p className="field-error">
                            {
                                errors
                                    .description
                                    .message
                            }
                        </p>
                    )}
                </div>

                {isSubmitting && (
                    <div
                        className="upload-progress"
                        aria-label="Upload progress"
                    >
                        <div>
                            <span>
                                Uploading...
                            </span>

                            <strong>
                                {uploadProgress}%
                            </strong>
                        </div>

                        <progress
                            max={100}
                            value={
                                uploadProgress
                            }
                        />
                    </div>
                )}

                <button
                    className="primary-button"
                    type="submit"
                    disabled={isSubmitting}
                >
                    <UploadCloud
                        size={18}
                        aria-hidden="true"
                    />

                    {isSubmitting
                        ? "Uploading..."
                        : "Upload file"}
                </button>
            </form>
        </section>
    );
}