import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "InsuredMine API Documentation",
      version: "1.0.0",
      description: "API Documentation for InsuredMine Backend App",
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 4000}`,
        description: "Development Server",
      },
    ],
  },
  apis: ["./src/routes/*.js", "./src/routes/**/*.js"],
};

export const swaggerSpec = swaggerJsdoc(options);


export const setupSwagger = (app) => {
  const isDevEnv = (process.env.NODE_ENV || "development") === "development";
  const isSwaggerExplicitlyEnabled = process.env.SWAGGER_ENABLED === "true";

  if (isDevEnv || (isSwaggerExplicitlyEnabled && process.env.NODE_ENV !== "production")) {
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  }
};

export default setupSwagger;
