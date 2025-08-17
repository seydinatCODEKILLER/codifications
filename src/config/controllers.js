import { AuthController } from "../controllers/AuthController.js";
import { AdminController } from "../controllers/AdminController.js";
import { BlocController } from "../controllers/BlocController.js";

export function createControllers(container, store, router, eventBus) {
  return {
    auth: new AuthController(container, store, router, eventBus),
    admin: new AdminController(container, eventBus),
    bloc: new BlocController(container, eventBus),
  };
}
