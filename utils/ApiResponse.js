/**
 * Standardized API Response Helper
 * Ensures every endpoint returns a consistent JSON shape.
 */
class ApiResponse {
  /**
   * Send a success response.
   * @param {object} res - Express response object
   * @param {string} message - Human-readable message
   * @param {*} data - Response payload
   * @param {number} statusCode - HTTP status code (default 200)
   */
  static success(res, message, data = null, statusCode = 200) {
    const response = {
      success: true,
      message,
    };

    if (data !== null && data !== undefined) {
      // If data is an array, include count
      if (Array.isArray(data)) {
        response.count = data.length;
      }
      response.data = data;
    }

    return res.status(statusCode).json(response);
  }

  /**
   * Send an error response.
   * @param {object} res - Express response object
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code (default 500)
   * @param {*} errors - Detailed error info (optional)
   */
  static error(res, message, statusCode = 500, errors = null) {
    const response = {
      success: false,
      message,
    };

    if (errors) {
      response.errors = errors;
    }

    return res.status(statusCode).json(response);
  }
}

module.exports = ApiResponse;
