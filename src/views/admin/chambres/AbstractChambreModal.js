import { Modal } from "../../../components/modal/Modal.js";
import { validators } from "../../../utils/Validator.js";

export class AbstractChambreModal {
  constructor(app, config = {}) {
    this.app = app;
    this.controller = app.getController("chambre");
    this.config = config; // { title, chambre? }
    this.service = app.getService("chambres");
    this.etageService = app.getService("etages");
    this.init();
  }

  async open() {
    this.form.reset();
    Object.keys(this.fields || {}).forEach((f) => this.clearError(f));
    await this.populateEtages();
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
              <span class="label-text">Code chambre</span>
            </label>
          <input type="text" placeholder="le code est generer" name="code" class="input input-bordered input-primary bg-gray-100" readonly>
      </div>


        <div class="form-control">
          <label class="label">
            <span class="label-text">Numéro <span class="text-error">*</span></span>
          </label>
          <input type="text" name="numero" class="input input-bordered input-primary" required minlength="1" maxlength="10">
          <div data-error="numero" class="text-error text-sm mt-1 hidden"></div>
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text">Capacité <span class="text-error">*</span></span>
          </label>
          <input type="number" name="capacite" class="input input-bordered input-primary" required min="1" max="1000">
          <div data-error="capacite" class="text-error text-sm mt-1 hidden"></div>
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text">Étage associé <span class="text-error">*</span></span>
          </label>
          <select name="id_etage" class="select select-bordered select-primary" required>
            <option value="">-- Sélectionner un étage --</option>
          </select>
          <div data-error="id_etage" class="text-error text-sm mt-1 hidden"></div>
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text">Statut</span>
          </label>
          <select name="statut" class="select select-bordered select-primary">
            <option value="libre">Libre</option>
            <option value="occuper">Occupée</option>
          </select>
          <div data-error="statut" class="text-error text-sm mt-1 hidden"></div>
        </div>
      </div>
    `;
  }

  async populateEtages() {
    try {
      const etages = await this.etageService.getEtages();
      const select = this.form.querySelector('[name="id_etage"]');
      etages.forEach((e) => {
        const opt = document.createElement("option");
        opt.value = e.id;
        opt.textContent = `${e.code_etage} - ${e.nom_etage}`;
        select.appendChild(opt);
      });
    } catch (err) {
      console.error("Erreur récupération étages:", err);
    }
  }

  async generateCode() {
    const etageId = this.form.querySelector('[name="id_etage"]').value;
    const numero = this.form.querySelector('[name="numero"]').value;

    if (!etageId || !numero) return;

    // Récupérer l'étage et le bloc
    const etage = await this.etageService.getById(etageId);
    const bloc = await this.etageService.getBlocById(etage.id_bloc);

    // Récupérer le modèle actif
    const modele = await this.app.getService("modeles").getActiveModele();

    const code = `${modele.prefix_bloc}${bloc.code_bloc}${modele.separator}${modele.prefix_etage}${etage.code_etage}${modele.separator}${modele.prefix_chambre}${numero}`;

    // Mettre à jour le champ code readonly
    this.form.querySelector('[name="code"]').value = code;
  }

  setupModal() {
    this.modal = new Modal({
      title: this.config.title || "Chambre",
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
      code: {
        value: "",
        error: "",
        validator: async (v) => {
          if (!validators.required(v)) return "Le code est requis";
          if (!validators.minLength(v, 2))
            return "Le code doit contenir au moins 2 caractères";
          const current = this.config?.chambre?.code || null;
          if (current && current.toLowerCase() === String(v).toLowerCase())
            return true;
          return await validators.isUnique(
            v,
            this.service.codeExists.bind(this.service),
            "code"
          );
        },
      },

      numero: {
        value: "",
        error: "",
        validator: async (v) => {
          if (!validators.required(v)) return "Le numéro est requis";
          const current = this.config?.chambre?.numero || null;
          if (current && current === String(v)) return true;
          return await validators.isUnique(
            v,
            this.service.numeroExists.bind(this.service),
            "numero"
          );
        },
      },

      capacite: {
        value: "",
        error: "",
        validator: (v) => {
          if (!validators.required(v)) return "La capacité est requise";
          if (isNaN(Number(v)) || Number(v) <= 0)
            return "La capacité doit être un nombre positif";
          return true;
        },
      },

      id_etage: {
        value: "",
        error: "",
        validator: (v) =>
          validators.required(v) || "L'étage associé est obligatoire",
      },

      statut: {
        value: "",
        error: "",
        validator: (v) => true,
      },
    };
  }

  setupEvents() {
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));

    const etageInput = this.form.querySelector('[name="id_etage"]');
    const numeroInput = this.form.querySelector('[name="numero"]');

    etageInput.addEventListener("change", () => this.generateCode());
    numeroInput.addEventListener("input", () => this.generateCode());

    this.form.querySelectorAll("input, select").forEach((el) => {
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
        code: fd.get("code"),
        numero: fd.get("numero"),
        capacite: Number(fd.get("capacite")),
        statut: fd.get("statut"),
        id_etage: fd.get("id_etage"),
      };
      await this.processFormData(data);
      this.close();
    } catch (err) {
      console.error("Erreur formulaire Chambre:", err);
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
