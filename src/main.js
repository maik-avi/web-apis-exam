import "./style.css";

const apiKey = import.meta.env.VITE_API_KEY;

const galeria = document.getElementById("galeria");
const buscador = document.getElementById("buscador");
const orden = document.getElementById("orden");
const anterior = document.getElementById("anterior");
const siguiente = document.getElementById("siguiente");
const paginaActual = document.getElementById("pagina-actual");

let razas = [];
let pagina = 1;

async function pedirDatos(ruta) {
  const respuesta = await fetch("https://api.thedogapi.com/v1" + ruta, {
    headers: { "x-api-key": apiKey },
  });

  if (!respuesta.ok) {
    throw new Error("Error al consultar la");
  }

  return respuesta.json();
}

function crearTarjeta(raza) {
  const tarjeta = document.createElement("button");
  tarjeta.type = "button";
  tarjeta.className = "tarjeta-raza";

  const imagen = document.createElement("img");
  imagen.alt = raza.name;

  let fotoActual = raza.image;

  if (fotoActual?.url) {
    imagen.src = fotoActual.url;
    tarjeta.append(imagen);
  }

  const nombre = document.createElement("span");
  nombre.textContent = raza.name;

  const mensaje = document.createElement("small");
  tarjeta.append(nombre, mensaje);

  tarjeta.addEventListener("click", async () => {
    tarjeta.disabled = true;
    mensaje.textContent = "";

    try {
      const fotos = await pedirDatos(`/images/search?breed_ids=${raza.id}&limit=10`);

      for (const foto of fotos) {
        if (foto.url === fotoActual?.url || foto.id === fotoActual?.id) {
          continue;
        }

        fotoActual = foto;
        imagen.src = foto.url;
        tarjeta.prepend(imagen);
        return;
      }
    } catch (error) {
      mensaje.textContent = "No se ha podido cambiar la foto.";
      console.error(error);
    } finally {
      tarjeta.disabled = false;
    }
  });

  return tarjeta;
}

function mostrarRazas() {
  const texto = buscador.value.trim().toLowerCase();
  const resultados = razas.filter((raza) => raza.name.toLowerCase().includes(texto));

  resultados.sort((a, b) => a.name.localeCompare(b.name));

  if (orden.value === "za") {
    resultados.reverse();
  }

  const totalPaginas = Math.ceil(resultados.length / 12);
  const inicio = (pagina - 1) * 12;
  const razasVisibles = resultados.slice(inicio, inicio + 12);

  galeria.replaceChildren();
  paginaActual.textContent = "";
  anterior.disabled = pagina === 1;
  siguiente.disabled = pagina >= totalPaginas;

  if (resultados.length === 0) {
    galeria.textContent = "No se han encontrado razas.";
    return;
  }

  for (const raza of razasVisibles) {
    galeria.append(crearTarjeta(raza));
  }

  paginaActual.textContent = `Página ${pagina} de ${totalPaginas}`;
}

function cambiarPagina(nuevaPagina) {
  pagina = nuevaPagina;
  mostrarRazas();
}

async function cargarRazas() {
  if (!apiKey) {
    galeria.textContent = "Falta VITE_API_KEY en el archivo .env";
    return;
  }

  try {
    razas = await pedirDatos("/breeds");
  } catch {
    galeria.textContent = "No se han podido cargar las razas.";
    return;
  }

  buscador.addEventListener("input", () => cambiarPagina(1));
  orden.addEventListener("change", () => cambiarPagina(1));
  anterior.addEventListener("click", () => cambiarPagina(pagina - 1));
  siguiente.addEventListener("click", () => cambiarPagina(pagina + 1));

  mostrarRazas();
}

cargarRazas();
