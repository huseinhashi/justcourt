// This file is responsible for syncing the database with the models defined in the application.
import sequelize from "./connection.js";
import "../models/index.js"; // ensures every model + association is registered before syncing

const syncDatabase = async () => {
  try {
    // Use the default sync behavior to create tables only if they do not exist
    await sequelize.sync({ alter: true });
    console.log("Database synced successfully!");
  } catch (error) {
    console.error("Error syncing database:", error);
  }
};

export default syncDatabase;
