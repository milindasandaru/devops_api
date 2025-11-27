export const cookies = {
    getOptions: () => ({
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000, // 15 minutes
    }),

    set: (res, name, value, options = {}) => {
        res.cookie(name, value, { ...cookies.getOptions(), ...options });
    },

    clear: (res, name, options = {}) => {
        res.clearCookie(name, { ...cookies.getOptions(), ...options });
    },

    get: (req, name) => {
        return req.cookies[name];
    }
}

/*export const cookies = {
    parse: (cookieHeader) => {
        const cookies = {};
        if (!cookieHeader) return cookies;
        const cookiePairs = cookieHeader.split('; ');
        for (const pair of cookiePairs) {
            const [name, value] = pair.split('=');
            cookies[name.trim()] = value.trim();
        }
        return cookies;
    },
    serialize: (name, value, options = {}) => {
        let cookieString = `${name}=${value}`;
        if (options.maxAge) {
            cookieString += `; Max-Age=${options.maxAge}`;
        }
        if (options.domain) {
            cookieString += `; Domain=${options.domain}`;
        }
        if (options.path) {
            cookieString += `; Path=${options.path}`;
        }
        if (options.expires) {
            cookieString += `; Expires=${options.expires.toUTCString()}`;
        }
        if (options.httpOnly) {
            cookieString += `; HttpOnly`;
        }
        if (options.secure) {
            cookieString += `; Secure`;
        }
        if (options.sameSite) {
            cookieString += `; SameSite=${options.sameSite}`;
        } 
        return cookieString;
    }
};*/