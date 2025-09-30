import jwt from 'jsonwebtoken';
import jwtConfig from '../config/jwt.config.js';
import { ErrorTokenInvalidException } from '../exceptions/error-token-invalid.exception.js';
import { ErrorTokenExpiredException } from '../exceptions/error-token-expired.exception.js';
import { ErrorAuthenticationException } from '../exceptions/error-authentication.exception.js';

export const authenticateAccessToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token)
        throw new ErrorAuthenticationException();

    try {
        // Verifikasi access token
        const decoded = jwt.verify(token, jwtConfig.publicKey, {
            algorithms: ['RS256'],
            issuer: 'auth-service',
            audience: 'microservices-project'
        });

        // Attach user info ke request
        // req.user = decoded;
        // req.userId = decoded.sub;
        req.payload = {
            user_id: decoded.sub,
            tenant_id: decoded.tenant,
        }

        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return next(new ErrorTokenExpiredException('Access token expired'));
        }
        if (error instanceof jwt.JsonWebTokenError) {
            return next(new ErrorTokenInvalidException('Invalid access token'));
        }
        return next(new ErrorAuthenticationException('Authentication failed'));
    }
};

export const authenticateRefreshToken = (req, res, next) => {
    // const authHeader = req.headers.authorization;
    // const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    const token = req.body.token;
    if (!token) 
        throw new ErrorAuthenticationException();

    try {

        // Verifikasi access token
        const decoded = jwt.verify(token, jwtConfig.publicKey, {
            algorithms: ['RS256'],
            issuer: 'auth-service',
            audience: 'microservices-project'
        });

        // Attach user info ke request
        req.payload = {
            user_id: decoded.sub,
            token_id: decoded.id,
        }

        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return next(new ErrorTokenExpiredException('Refresh token expired'));
        }
        if (error instanceof jwt.JsonWebTokenError) {
            return next(new ErrorTokenInvalidException('Invalid refreshtoken'));
        }
        return next(new ErrorAuthenticationException('Authentication failed'));
    }
};