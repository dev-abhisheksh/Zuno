import { Request, Response, NextFunction, RequestHandler } from "express";

const asyncHandler =
    (fn: RequestHandler) =>
        async (req: Request, res: Response, next: NextFunction): Promise<void> => {
            try {
                await fn(req, res, next);
            } catch (error) {
                next(error);
            }
        };

export default asyncHandler;
