import { Modal } from "../../../components/modal/Modal.js";
import { validators } from "../../../utils/Validator.js";

export class AbstractEtageModal {
  constructor(app, config = {}) {
    this.app = app;
    this.controller = app.getController("etage");
    this.config = config; // { title, etage? }
    this.service = app.getService("etages");
    this.blocService = app.getService("blocs");
    this.init();
  }

  async open() {
    this.form.reset();
    Object.keys(this.fields || {}).forEach((f) => this.clearError(f));
    await this.populateBlocs();
    this.initForm();
    this.modal.open();
  }

  init() {
    this.createForm();
    this.setupModal();
    this.setupValidation();
    this.setupEvents();
    this.initForm();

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
            <span class="label-text">Code de l'étage <span class="text-error">*</span></span>
          </label>
          <input type="text" name="code_etage" class="input input-bordered input-primary" required minlength="2" maxlength="30">
          <div data-error="code_etage" class="text-error text-sm mt-1 hidden"></div>
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text">Nom de l'étage <span class="text-error">*</span></span>
          </label>
          <input type="text" name="nom_etage" class="input input-bordered input-primary" required minlength="2" maxlength="80">
          <div data-error="nom_etage" class="text-error text-sm mt-1 hidden"></div>
        </div>

        <!-- 🔥 Nouveau champ select pour bloc -->
        <div class="form-control">
          <label class="label">
            <span class="label-text">Bloc associé <span class="text-error">*</span></span>
          </label>
          <select name="id_bloc" class="select select-bordered select-primary" required>
            <option value="">-- Sélectionner un bloc --</option>
          </select>
          <div data-error="id_bloc" class="text-error text-sm mt-1 hidden"></div>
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

  async populateBlocs() {
    try {
      const blocs = await this.blocService.getBlocs();
      const select = this.form.querySelector('[name="id_bloc"]');
      blocs.forEach((b) => {
        const opt = document.createElement("option");
        opt.value = b.id;
        opt.textContent = `${b.code_bloc} - ${b.nom_bloc}`;
        select.appendChild(opt);
      });
    } catch (err) {
      console.error("Erreur récupération blocs:", err);
    }
  }

  setupModal() {
    this.modal = new Modal({
      title: this.config.title || "Étage",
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

  setupValidation() {
    this.fields = {
      code_etage: {
        value: "",
        error: "",
        validator: async (v) => {
          if (!validators.required(v)) return "Le code est requis";
          if (!validators.minLength(v, 2))
            return "Le code doit contenir au moins 2 caractères";
          const current = this.config?.etage?.code_etage || null;
          if (current && current.toLowerCase() === String(v).toLowerCase())
            return true;
          return await validators.isUnique(
            v,
            this.service.codeExists.bind(this.service),
            "code_etage"
          );
        },
      },

      nom_etage: {
        value: "",
        error: "",
        validator: async (v) => {
          if (!validators.required(v)) return "Le nom est requis";
          if (!validators.minLength(v, 2))
            return "Le nom doit contenir au moins 2 caractères";
          const current = this.config?.etage?.nom_etage || null;
          if (current && current.toLowerCase() === String(v).toLowerCase())
            return true;
          return await validators.isUnique(
            v,
            this.service.nameExists.bind(this.service),
            "nom_etage"
          );
        },
      },

      niveau: {
        value: "",
        error: "",
        validator: (v) => {
          if (!validators.required(v)) return "Le niveau est requis";
          if (isNaN(Number(v))) return "Le niveau doit être un nombre";
          return true;
        },
      },

      description: {
        value: "",
        error: "",
        validator: (v) => {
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

  async handleSubmit(e) {
    e.preventDefault();
    if (!(await this.validateForm())) return;

    this.modal.setButtonLoading?.("submit", true);
    try {
       const fd = new FormData(this.form);
       const data = {
         code_etage: fd.get("code_etage"),
         nom_etage: fd.get("nom_etage"),
         id_bloc: fd.get("id_bloc"), // 🔥 remplacé niveau par id_bloc
         description: fd.get("description")?.trim(),
       };
      await this.processFormData(data);
      this.close();
    } catch (err) {
      console.error("Erreur formulaire Etage:", err);
      this.app.services.notifications.show(err?.message || "Erreur", "error");
    } finally {
      this.modal.setButtonLoading?.("submit", false);
    }
  }

  initForm() {}

  async processFormData(_data) {
    throw new Error("Method 'processFormData' must be implemented");
  }

  close() {
    this.modal.close();
  }
}
