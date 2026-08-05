export { };

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                name: string;
                email: string;
            };

            validated?: {
                body?: unknown;
                params?: unknown;
                query?: unknown;
            };
        }
    }
}