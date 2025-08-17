import { AbstractBlocModal } from "./AbstractBlocModal.js";

export class BlocFormModal extends AbstractBlocModal {
  constructor(app) {
    super(app, { title: "Ajouter un bloc" });
  }

  getSubmitButtonText() {
    return "Enregistrer";
  }

  async processFormData(formData) {
    await this.controller.createBloc(formData);
    this.app.eventBus.publish("blocs:updated");
  }
}
