import type { ICustomer } from "../models/Customer.js";
import type { IAdmin } from "../models/Admin.js";

declare global {
  namespace Express {
    interface Request {
      customer?: ICustomer;
      admin?: IAdmin;
    }
  }
}

export {};
