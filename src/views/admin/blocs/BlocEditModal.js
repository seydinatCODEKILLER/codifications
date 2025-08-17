import { AbstractBlocModal } from "./AbstractBlocModal.js";

export class BlocEditModal extends AbstractBlocModal {
  constructor(app, bloc) {
    super(app, { title: "Modifier le bloc", bloc });
    this.bloc = bloc;
  }

  initForm() {
    if (!this.bloc) return;
    this.form.querySelector('[name="code_bloc"]').value =
      this.bloc.code_bloc || "";
    this.form.querySelector('[name="nom_bloc"]').value =
      this.bloc.nom_bloc || "";
    this.form.querySelector('[name="description"]').value =
      this.bloc.description || "";
  }

  getSubmitButtonText() {
    return "Mettre à jour";
  }

  async processFormData(formData) {
    await this.controller.updateBloc(this.bloc.id, formData);
  }
}
