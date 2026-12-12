declare global {
    namespace Express {
        interface Request {
            user?: {
                username: string,
                userId: string
            }
            profile?: {
                id: string,
                name: string
            }
        }
    }
}

export {};
