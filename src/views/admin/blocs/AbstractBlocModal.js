import { Modal } from "../../../components/modal/Modal.js";
import { validators } from "../../../utils/Validator.js";

export class AbstractBlocModal {
  constructor(app, config = {}) {
    this.app = app;
    this.controller = app.getController("bloc");
    this.config = config; // { title, bloc? }
    this.service = app.getService("blocs");
    this.init();
  }

  open() {
    // reset simple + effacer erreurs
    this.form.reset();
    Object.keys(this.fields || {}).forEach((f) => this.clearError(f));
    this.initForm(); // pré-remplissage si édition
    this.modal.open();
  }

  init() {
    this.createForm();
    this.setupModal();
    this.setupValidation();
    this.setupEvents();
    this.initForm(); // au cas où on ouvre directement
  }

  createForm() {
    this.form = document.createElement("form");
    this.form.className = "space-y-4";
    this.form.noValidate = true;
    this.form.innerHTML = this.getFormTemplate();
  }

  getFormTemplate() {
    return `
      <div class="grid grid-cols-1 gap-4">
        <div class="form-control">
          <label class="label">
            <span class="label-text">Code du bloc <span class="text-error">*</span></span>
          </label>
          <input type="text" name="code_bloc" class="input input-bordered input-primary" required minlength="2" maxlength="30">
          <div data-error="code_bloc" class="text-error text-sm mt-1 hidden"></div>
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text">Nom du bloc <span class="text-error">*</span></span>
          </label>
          <input type="text" name="nom_bloc" class="input input-bordered input-primary" required minlength="2" maxlength="80">
          <div data-error="nom_bloc" class="text-error text-sm mt-1 hidden"></div>
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text">Description</span>
          </label>
          <textarea name="description" class="textarea textarea-bordered textarea-primary h-28" maxlength="500"></textarea>
          <div data-error="description" class="text-error text-sm mt-1 hidden"></div>
        </div>
      </div>
    `;
  }

  setupModal() {
    this.modal = new Modal({
      title: this.config.title || "Bloc",
      content: this.form,
      size: "xl",
      footerButtons: [
        {
          text: "Annuler",
          className: "btn-ghost",
          action: "cancel",
          onClick: () => this.close(),
        },
        {
          text: this.getSubmitButtonText(),
          className: "btn-primary",
          action: "submit",
          onClick: (e) => this.handleSubmit(e),
          closeOnClick: false,
        },
      ],
    });
  }

  getSubmitButtonText() {
    return "Valider";
  }

  getLoadingText() {
    return "Enregistrement...";
  }

  // ---------- VALIDATION ----------
  setupValidation() {
    this.fields = {
      code_bloc: {
        value: "",
        error: "",
        validator: async (v) => {
          if (!validators.required(v)) return "Le code du bloc est requis";
          if (!validators.minLength(v, 2))
            return "Le code doit contenir au moins 2 caractères";

          // autoriser la même valeur lors d'une édition
          const current = this.config?.bloc?.code_bloc || null;
          if (current && current.toLowerCase() === String(v).toLowerCase()) {
            return true;
          }

          // unicité côté service
          return await validators.isUnique(
            v,
            this.service.codeExists.bind(this.service),
            "code_bloc"
          );
        },
      },

      nom_bloc: {
        value: "",
        error: "",
        validator: async (v) => {
          if (!validators.required(v)) return "Le nom du bloc est requis";
          if (!validators.minLength(v, 2))
            return "Le nom doit contenir au moins 2 caractères";

          const current = this.config?.bloc?.nom_bloc || null;
          if (current && current.toLowerCase() === String(v).toLowerCase()) {
            return true;
          }

          return await validators.isUnique(
            v,
            this.service.nameExists.bind(this.service),
            "nom_bloc"
          );
        },
      },

      description: {
        value: "",
        error: "",
        validator: (v) => {
          // Champ optionnel : si vide => OK ; sinon min 5
          if (!v) return true;
          if (!validators.minLength(v, 5))
            return "La description doit contenir au moins 5 caractères";
          return true;
        },
      },
    };
  }

  setupEvents() {
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));

    // blur + input pour affichage d'erreurs instantané
    this.form.querySelectorAll("input, textarea").forEach((el) => {
      el.addEventListener("blur", () => this.validateField(el.name));
      el.addEventListener("input", () => {
        if (this.fields[el.name]?.error) this.clearError(el.name);
      });
    });
  }

  async validateForm() {
    let isValid = true;
    for (const name of Object.keys(this.fields)) {
      await this.validateField(name);
      if (this.fields[name].error) isValid = false;
    }
    return isValid;
  }

  async validateField(name) {
    if (!this.fields[name]) return;

    const input = this.form.querySelector(`[name="${name}"]`);
    if (!input) return;

    const value = input.value?.trim?.() ?? input.value;
    this.fields[name].value = value;

    const result = await this.fields[name].validator(value);
    // result peut être true (OK) ou un message string (erreur)
    this.fields[name].error = result === true ? "" : result;

    this.displayError(name);
  }

  displayError(name, customError = null) {
    const errorText = customError ?? this.fields[name]?.error ?? "";
    const errorEl = this.form.querySelector(`[data-error="${name}"]`);
    const input = this.form.querySelector(`[name="${name}"]`);

    if (errorEl) {
      errorEl.textContent = errorText || "";
      errorEl.classList.toggle("hidden", !errorText);
    }
    if (input) {
      input.classList.toggle("input-error", !!errorText);
    }
  }

  clearError(name) {
    this.displayError(name, "");
  }
  // ---------- /VALIDATION ----------

  initForm() {
    // surclassement par la classe fille (ex: BlocEditModal)
  }

  async handleSubmit(e) {
    e.preventDefault();

    if (!(await this.validateForm())) return;

    this.modal.setButtonLoading?.("submit", true, this.getLoadingText());
    try {
      const fd = new FormData(this.form);
      const data = {
        code_bloc: fd.get("code_bloc")?.trim(),
        nom_bloc: fd.get("nom_bloc")?.trim(),
        description: fd.get("description")?.trim(),
      };
      await this.processFormData(data);
      this.close();
    } catch (err) {
      console.error("Erreur formulaire Bloc:", err);
      this.app.services.notifications.show(
        err?.message || "Une erreur est survenue",
        "error"
      );
    } finally {
      this.modal.setButtonLoading?.("submit", false);
    }
  }

  async processFormData(_data) {
    throw new Error("Method 'processFormData' must be implemented");
  }

  close() {
    this.modal.close();
  }
}
