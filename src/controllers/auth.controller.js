import logger from "#config/logger.js";
import { registerSchema } from '#validations/auth.validation.js';
import { formatValidationErrors } from '#utils/format.js';

export const signup = async (req, res, next) => {
    try {
        const ValidationResult = registerSchema.safeParse({ body: req.body });

        if (!ValidationResult.success) {
            const formattedErrors = formatValidationErrors(ValidationResult.error);
            logger.warn(`Signup Validation Failed: ${formattedErrors}`);
            return res.status(400).json({ error: "Validation failed.", details: formattedErrors });
        }

        // Proceed with user creation logic here
        let { name, email, role } = ValidationResult.data.body;
        // Set default role if not provided
        if (!role) role = 'user';

        // Generate user ID automatically (simple UUID)
        const userId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 10);

        // Simulate user creation
        logger.info(`User signed up: ${email}`);
        return res.status(201).json({ message: "User created successfully", user: { id: userId, name, email, role } });

    } catch (error) {
        logger.error("Signup Error: ", error);
        if (error.message === 'User already exists') {
            return res.status(409).json({ message: "User already exists" });
        }
        res.status(500).json({ message: "Internal Server Error" });
        next(error);
    }
};