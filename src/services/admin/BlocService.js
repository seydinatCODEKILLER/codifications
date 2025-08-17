import { AbstractService } from "../AbstractService.js";
import { Bloc } from "../../models/Bloc.js";

export class BlocService extends AbstractService {
  constructor(app) {
    super(app);
  }

  async getBlocs() {
    return await this.api.get("/blocs");
  }

  async createBloc(data) {
    const idBloc = String(await this.generateId("/blocs"));
    const bloc = new Bloc({ ...data, id: idBloc });
    return await this.api.post("/blocs", bloc.toJSON());
  }

  async codeExists(v) {
    const users = await this.api.get("/blocs");
    return users.some((u) => u.code_bloc?.toLowerCase() === v.toLowerCase());
  }

  async nameExists(v) {
    const users = await this.api.get("/blocs");
    return users.some((u) => u.nom_bloc?.toLowerCase() === v.toLowerCase());
  }

  async updateBloc(id, data) {
    return await this.api.patch(`/blocs/${id}`, data);
  }

  async softDeleteBloc(id) {
    return await this.api.patch(`/blocs/${id}`, { deleted: true });
  }

  async restoreBloc(id) {
    return await this.api.patch(`/blocs/${id}`, { deleted: false });
  }
}
