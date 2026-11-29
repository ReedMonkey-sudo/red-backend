import type { ZodError, ZodIssue } from "zod";
import { HTTP_ERROR_LITERALS } from "./helper";
export const HTTP_STATUS = {
	OK: 200,
	CREATED: 201,
	BAD_REQUEST: 400,
	UNAUTHORIZED: 401,
	FORBIDDEN: 403,
	NOT_FOUND: 404,
	CONFLICT: 409,
	VALIDATION_ERROR: 422,
	INTERNAL_SERVER_ERROR: 500
} as const;

const capitalize = (str: string): string => {
	if (!str) return str;
	return str.charAt(0).toUpperCase() + str.slice(1);
};

export const formatZodError = (error: ZodError | ZodIssue[] | string): string => {
	if (typeof error === "string") {
		return capitalize(error);
	}

	const issues: ZodIssue[] = Array.isArray(error) ? error : (error as ZodError)?.issues || [];
	if (!issues || issues.length === 0) {
		return "Validation failed";
	}

	return issues
		.map((issue) => {
			const path = issue.path.filter((p) => p !== undefined && p !== "").join(".");
			const msg = issue.message;

			// Transform raw generic zod messages into readable ones
			if (
				issue.code === "invalid_type" &&
				((issue as any).received === "undefined" || (msg.includes("expected") && msg.includes("received undefined")))
			) {
				return capitalize(path ? `${path} is required` : "Field is required");
			}

			if (path) {
				if (msg.toLowerCase().startsWith(path.toLowerCase())) {
					return capitalize(msg);
				}
				return `${capitalize(path)}: ${msg}`;
			}

			return capitalize(msg);
		})
		.join(", ");
};

// Validation Error Thrower
export const throwErrorOnValidation = (validationInput: string | ZodError | ZodIssue[]): never => {
	const validationstring = formatZodError(validationInput);
	const errorMessage = new Error(validationstring);
	errorMessage.name = "ValidationError";
	throw errorMessage;
};

export const DUPLICATE_INVITATION_ERROR = "DUPLICATE_INVITATION";

export type DuplicateInvitationPayload = {
	verdict: string;
	invitationId?: number;
	category?: string | null;
};

// Thrown when a guest is already on an event's guest list. Carries the existing
// invitation details so the client can render a specific message instead of a
// generic failure string.
export class DuplicateInvitationError extends Error {
	public readonly code = DUPLICATE_INVITATION_ERROR;
	public readonly verdict: string;
	public readonly invitationId?: number;
	public readonly category?: string | null;

	constructor(payload: DuplicateInvitationPayload) {
		super(
			payload.verdict === "draft"
				? "This guest is already saved as a draft for this event. No invitation has been sent yet."
				: `This guest is already invited to this event (${payload.verdict}).`,
		);
		this.name = "DuplicateInvitationError";
		this.verdict = payload.verdict;
		this.invitationId = payload.invitationId;
		this.category = payload.category;
	}
}

export const throwDuplicateInvitationError = (
	payload: DuplicateInvitationPayload,
): never => {
	throw new DuplicateInvitationError(payload);
};
export const throwNotFoundError: (resource: string) => never = (resource) => {
	const error = new Error(`NOT_FOUND: ${resource} not found`);
	error.name = "NOT_FOUND";
	throw error;
}
export const throwUnauthorizedError: (message?: string) => never = (message = "Unauthorized access") => {
	const error = new Error(`UNAUTHORIZED: ${message}`);
	error.name = "UNAUTHORIZED";
	throw error;
};

export const throwForbiddenError: (message?: string) => never = (message = "Access denied") => {
	const error = new Error(`Forbidden: ${message}`);
	error.name = "Forbidden";
	throw error;
};

