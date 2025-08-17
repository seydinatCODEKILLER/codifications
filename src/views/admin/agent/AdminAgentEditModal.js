// src/views/admin/modals/AgentEditModal.js
import { AbstractAgentModal } from "./AbstractAgentModal.js";

export class AgentEditModal extends AbstractAgentModal {
  constructor(app, agent) {
    super(app, {
      title: `Modifier ${agent.prenom} ${agent.nom}`,
      requirePassword: false,
      agent,
    });
    this.agent = agent;
  }

  initForm() {
    if (!this.agent) return;

    this.form.querySelector('[name="nom"]').value = this.agent.nom || "";
    this.form.querySelector('[name="prenom"]').value =
      this.agent.prenom || "";
    this.form.querySelector('[name="email"]').value =
      this.agent.email || "";
    this.form.querySelector('[name="password"]').value =
      this.agent.password || "";

    if (
      this.agent.telephone &&
      this.agent.telephone.startsWith("+221")
    ) {
      const tel = this.agent.telephone.substring(4);
      this.form.querySelector('[name="telephone"]').value = tel;
    }

    if (this.agent.avatar) {
      const preview = this.form.querySelector("#avatar-preview");
      const previewContainer = this.form.querySelector(".avatar-preview");
      preview.src = this.agent.avatar;
      previewContainer.classList.remove("hidden");
    }
  }

  async processFormData(formData) {
    await this.controller.updateAgent(this.agent.id, formData);
  }
}
