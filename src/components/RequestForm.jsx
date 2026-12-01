import { useForm } from "react-hook-form";

import { API } from "../api.js"; // new
import { SPECIES, LABELS } from "../data/species.js";

function RequestForm({ onSent }) {
  const {
    register,
    handleSubmit,
    watch,
    setError, // new
    formState: { errors, isSubmitting },
  } = useForm({
     mode: "onTouched",
     shouldUnregister: true, 
    });

  const species = watch("species");
  const reason = watch("reason") ?? ""; // new

  async function sendRequest(data) {
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json();
        setError(body.field, { message: body.error });
        return;
      }
      const appointment = await res.json();
      onSent(appointment);
    } catch (err) {
      console.error(err);
      setError("root", {
        message: "Could not reach the clinic. Try again in a minute.",
      });
    }
  }

  return (
    <section className="panel">
      <h2 className="panel-title">Your pet</h2>
      <form className="request-form" onSubmit={handleSubmit(sendRequest)}>
        {errors.root && (
          <p className="form-error">{errors.root.message}</p>
        )}
        <div className="field">
          <label className="field-label" htmlFor="petName">Pet's name</label>
          <input
           id="petName"
           className={errors.petName ? "input input-error" : "input"}
           {...register("petName", {
            required: "Enter your pet's name",
            validate: (value) =>
              value.trim() !== "" || "Enter a name, not only spaces",
           })}
          />
          {errors.petName && (
            <p className="field-error">{errors.petName.message}</p>
          )}
        </div>

        <div className="field-row">
          <div className="field">
            <label className="field-label" htmlFor="species">Animal</label>
            <select
              id="species"
              className={errors.species ? "input input-error" : "input"}
              {...register("species", {
               required: "Choose the kind of animal",
              })}
            >
              <option value="">Choose one</option>
              {SPECIES.map((kind) => (
                <option key={kind} value={kind}>
                  {LABELS[kind]}
                </option>
              ))}
            </select>
            {errors.species && (
              <p className="field-error">{errors.species.message}</p>
            )}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              className={errors.weightKg ? "input input-error" : "input"}
              type="number"
              step="0.1"
              {...register("weightKg", {
                min: {value: 0.1, message: "Enter a weight from 0.1 to 100 kg" },
                max: { value: 100, message: "Enter a weight from 0.1 to 100 kg" },
                valueAsNumber: true,
              })}
            />
            {errors.weightKg && (
              <p className="field-error">{errors.weightKg.message}</p>
            )}
          </div>
        </div>

      {species === "other" && (
        <div className="field">
          <label className="field-label" htmlFor="otherSpecies">Which animal?</label>
          <input
           id="otherSpecies"
           className={errors.otherSpecies ? "input input-error" : "input"}
           {...register("otherSpecies", {
             required: "Say which animal your pet is",
           })}
          />
          {errors.otherSpecies && (
            <p className="field-error">{errors.otherSpecies.message}</p>
          )}
        </div>
      )}

        <div className="field-row">
          <div className="field">
            <label className="field-label" htmlFor="day">Day</label>
            <input
              id="day"
              className={errors.day ? "input input-error" : "input"}
              type="date"
              {...register("day", { required: "Choose a day" })}
            />
            {errors.day && (
              <p className="field-error">{errors.day.message}</p>
            )}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="phone">Your phone</label>
            <input
              id="phone"
              className={errors.phone ? "input input-error" : "input"}
              type="tel"
              {...register("phone", {
                 required: "Enter a phone number",
                 pattern: { // new
                  value: /^\d{3}-\d{3}-\d{4}$/, // new
                  message: "Enter the number as 206-555-0142", // new
                 }, // new
              })}
            />
            {errors.phone && (
              <p className="field-error">{errors.phone.message}</p>
            )}
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="reason">Reason for the visit</label>
          <textarea
            id="reason"
            className={errors.reason ? "input input-error" : "input"}
            rows="3"
            {...register("reason", {
              required: "Say why your pet needs to be seen",
              maxLength: { value: 200, message: "Keep it to 200 characters" },
            })}
          />
          <p className="field-error">{errors.reason.message}</p>
        </div>

        <button className="send-button" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Send request"}
        </button>
      </form>
    </section>
  );
}

export default RequestForm;
