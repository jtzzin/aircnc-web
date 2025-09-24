import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
// RHF + Zod
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import api from "../../services/api";
import camera from "../../assets/camera.svg";
import "./styles.css";

// schema de validação
const SpotSchema = z.object({
  company: z.string().min(1, "A empresa é obrigatória"),
  techs: z.string().min(1, "As tecnologias são obrigatórias"),
  price: z.string().optional(), // pode ficar vazio
  thumbnail: z.any().refine((file) => file instanceof File, "A imagem é obrigatória"),
});

export function New() {
  // estado do thumbnail
  const [thumbnail, setThumbnail] = useState(null);

  // preview da imagem
  const preview = useMemo(
    () => (thumbnail ? URL.createObjectURL(thumbnail) : null),
    [thumbnail]
  );

  const navigate = useNavigate();

  // config do react-hook-form com zod
  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(SpotSchema),
  });

  // quando envio o form
  async function onSubmit(data) {
    const formData = new FormData();
    const user_id = localStorage.getItem("user");

    formData.append("thumbnail", thumbnail);
    formData.append("company", data.company);
    formData.append("techs", data.techs);
    formData.append("price", data.price);

    await api.post("/spots", formData, { headers: { user_id } });
    navigate("/dashboard"); // redireciona
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* campo thumbnail */}
      <label
        id="thumbnail"
        style={{ backgroundImage: `url(${preview})` }}
        className={thumbnail ? "has-thumbnail" : ""}
      >
        <input
          type="file"
          onChange={(event) => {
            setThumbnail(event.target.files[0]);
            setValue("thumbnail", event.target.files[0]); // registra no form
          }}
        />
        <img src={camera} alt="Select img" />
      </label>
      {errors.thumbnail && <span style={{ color: "red" }}>{errors.thumbnail.message}</span>}

      {/* campo company */}
      <label htmlFor="company">*EMPRESA</label>
      <input id="company" placeholder="Sua empresa incrível" {...register("company")} />
      {errors.company && <span style={{ color: "red" }}>{errors.company.message}</span>}

      {/* campo techs */}
      <label htmlFor="techs">*TECNOLOGIAS</label>
      <input id="techs" placeholder="Quais tecnologias usam?" {...register("techs")} />
      {errors.techs && <span style={{ color: "red" }}>{errors.techs.message}</span>}

      {/* campo price */}
      <label htmlFor="price">VALOR DA DIÁRIA</label>
      <input id="price" placeholder="Valor cobrado por dia" {...register("price")} />

      <button type="submit" className="btn">Cadastrar</button>
    </form>
  );
}
