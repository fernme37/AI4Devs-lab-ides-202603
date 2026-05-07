import path from 'path';
import swaggerJsdoc from 'swagger-jsdoc';

const port = process.env.PORT ?? '3010';

/**
 * OpenAPI (Swagger) document merged from inline metadata and JSDoc on route modules.
 */
export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'ATS Candidate API',
      version: '1.0.0',
      description: 'Applicant tracking: authentication, candidates, education, work experience, and documents.',
    },
    servers: [{ url: `http://localhost:${port}` }],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'sid',
        },
      },
    },
  },
  apis: [path.join(process.cwd(), 'src', 'routes', '*.ts')],
});
