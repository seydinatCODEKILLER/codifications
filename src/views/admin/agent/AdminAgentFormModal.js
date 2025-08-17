import { AbstractAgentModal } from "./AbstractAgentModal.js";

export class AgentFormModal extends AbstractAgentModal {
  constructor(app, existingAgents = []) {
    super(app, {
      title: "Ajouter un agent",
      requirePassword: true,
    });
    this.existingAgents = existingAgents;
  }

  getSubmitButtonText() {
    return "Enregistrer";
  }

  async processFormData(formData) {
    await this.controller.createAgent(formData);
    this.app.eventBus.publish("agent:updated");
  }
}
