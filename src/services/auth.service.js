import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { Op } from "sequelize";
import { v4 as uuidv4 } from 'uuid';
import jwtConfig from "../../config/jwt.config.js"
import logger from "../../utils/logger.js"
import DTZ from "../../utils/date-time-zone.js"

import { ErrorNotFoundException } from "../../exceptions/error-not-found.exception.js";
import { ErrorTokenExpiredException } from "../../exceptions/error-token-expired.exception.js";

import { UserRepository } from "../repositories/user.repository.js"
import { RefreshTokenRepository } from "../repositories/refresh-token.repository.js"

export class AuthService {
    constructor({
        userRepository = () => new UserRepository(),
        refreshTokenRepository = () => new RefreshTokenRepository(),
    } = {}) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
    }
    
    #generateAccessToken(user) {
        // Create a JWT payload with user information
        const payload = {
            sub: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            tenant: '0191f630-a985-78c6-8f35-430b7d60232a',
            tenant_name: 'The Laundry Lab',
        };

        // Generate a token using the JWT library and the private key
        return jwt.sign(payload, jwtConfig.privateKey, {
            algorithm: 'RS256',
            expiresIn: jwtConfig.accessTokenExpiresIn,
            issuer: 'auth-service',
            audience: 'microservices-project'
        });
    }

    #generateRefreshToken(user, token_id) {
        const payload = {
            sub: user.id,
            id: token_id
        };

        return jwt.sign(payload, jwtConfig.privateKey, {
            algorithm: 'RS256',
            expiresIn: jwtConfig.refreshTokenExpiresIn,
            issuer: 'auth-service',
            audience: 'microservices-project'
        });
    }
    
    async login({ body }) {
        const user = await this.userRepository().where({ email: body.email, deleted_at: {[Op.is]: null}}).getOne(true);
        if (!user)
            throw new ErrorNotFoundException('Invalid credentials not found');

        logger.info('data-body:', user)
        logger.info( user.password_hash)
        // Verifikasi password
        const isPasswordValid = bcrypt.compare(body.password, user.password_hash);
        if (!isPasswordValid)
            throw new ErrorNotFoundException('Invalid credentials');

        // Generate access token
        const accessToken = this.#generateAccessToken(user);

        // Generate refresh token
        const tokenId = uuidv4();
        const refreshToken = this.#generateRefreshToken(user, tokenId);

        // Simpan refresh token ke database
        const dataRefresh = {
            user_id: user.id,
            token: tokenId,
            expires_at: new DTZ().add(jwtConfig.refreshTokenExpiresIn).format('unix'),
            created_at: new DTZ().get()
        }
        await this.refreshTokenRepository().params(dataRefresh).create();
        logger.info('dataRefresh:', dataRefresh)

        return {
            access_token: {
                token: accessToken,
                expired: new DTZ().add(jwtConfig.accessTokenExpiresIn).format('unix')
            },
            refresh_token: {
                token: refreshToken,
                expired: dataRefresh.expires_at
            }
        };
    }

    async logout({ payload }) {
        const { id_user, id_token } = payload;
        return await this.authRepository.deleteRefreshToken(refreshToken);
    }

    async refreshAccessToken({ payload }) {
        const { user_id, token_id } = payload;

        // Cari refresh token di database
        const tokenRecord = await this.refreshTokenRepository()
            .joinUser({attributes:["id", "first_name", "last_name", "email"]})
            .where({user_id, token: token_id})
            .getOne(true);
        if (!tokenRecord) {
            throw new ErrorTokenExpiredException();
        }

        // Generate access token
        const accessToken = this.#generateAccessToken(tokenRecord.user);

        return {
            token: accessToken,
            expired: new DTZ().add(jwtConfig.accessTokenExpiresIn).format('unix')
        };
    }
}

// export default AuthService;
