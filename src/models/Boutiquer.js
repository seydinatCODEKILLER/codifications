import { User } from "./User.js";

export class Boutiquier extends User {
  constructor(data = {}) {
    super(data);
    this.role = "agent";
  }

  toJSON() {
    return {
      ...super.toJSON(),
    };
  }
}
