declare global {
    namespace Express {
        interface Request {
            user?: {
                username: string,
                userId: string
            }
            // The profile this request is about, set by verifyProfile
            profile?: {
                id: string,
                name: string
            }
        }
    }
}

export {};
