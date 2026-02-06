// ---------- ALERTAS ----------
const alerta = document.getElementById("alerta");
function mostrarAlerta(msg, tipo="success"){
    alerta.textContent = msg;
    alerta.className = tipo==="error" ? "error" : "success";
    alerta.style.display="block";
    setTimeout(()=>alerta.style.display="none",3000);
}

// ---------- PRODUCTOS ----------
let productos = [];

function formatoDinero(valor){
    return valor.toLocaleString("es-AR",{style:"currency",currency:"ARS"});
}

function formatearPrecio(){
    const input = document.getElementById("precio");
    let valor = input.value.replace(/[^0-9]/g,'');
    if(!valor){input.value=""; return;}
    input.value = parseInt(valor).toLocaleString('es-AR',{style:'currency',currency:'ARS',minimumFractionDigits:0});
}

function agregarProducto(){
    const nombre = document.getElementById("nombre").value.trim();
    const categoria = document.getElementById("categoria").value.trim();
    let precioInput = document.getElementById("precio").value.replace(/\./g,'').replace('$','').replace(' ','').replace(',','.');
    const stock = parseInt(document.getElementById("stock").value);

    if(!nombre || !categoria || isNaN(precioInput) || isNaN(stock) || stock<0){
        mostrarAlerta("Completa todos los campos correctamente","error");
        return;
    }

    const precio = parseFloat(precioInput);
    if(productos.some(p=>p.nombre===nombre && p.categoria===categoria)){
        mostrarAlerta("Este producto ya existe","error");
        return;
    }

    productos.push({nombre,categoria,precio,stock,vendidos:0});
    mostrarProductos();
    guardarProductos();
    ["nombre","categoria","precio","stock"].forEach(id=>document.getElementById(id).value="");
    mostrarAlerta("Producto agregado correctamente");
}

function venderProducto(){
    const nombre = document.getElementById("nombreVenta").value.trim();
    const cantidad = parseInt(document.getElementById("cantidad").value);

    if(!nombre || isNaN(cantidad) || cantidad<=0){
        mostrarAlerta("Completa todos los campos correctamente","error");
        return;
    }

    const producto = productos.find(p=>p.nombre===nombre);
    if(!producto){
        mostrarAlerta("Producto no encontrado","error");
        return;
    }

    if(producto.stock<cantidad){
        mostrarAlerta("Stock insuficiente","error");
        return;
    }

    producto.stock-=cantidad;
    producto.vendidos+=cantidad;
    mostrarProductos();
    guardarProductos();
    ["nombreVenta","cantidad"].forEach(id=>document.getElementById(id).value="");
    mostrarAlerta(`Venta registrada. Ingreso: ${formatoDinero(cantidad*producto.precio)}`);
}

function mostrarProductos(){
    const lista=document.getElementById("lista");
    lista.innerHTML="";
    const filtro=document.getElementById("filtroCategoria").value.trim().toLowerCase();
    productos.forEach(p=>{
        if(filtro && !p.categoria.toLowerCase().includes(filtro)) return;
        const item=document.createElement("li");
        let color=p.stock===0?"red":p.stock<=5?"orange":"black";
        item.style.color=color;
        const totalProducto=p.precio*p.vendidos;
        item.textContent=`${p.nombre} (${p.categoria}) - Stock: ${p.stock} - Vendidos: ${p.vendidos} - Total: ${formatoDinero(totalProducto)}`;
        const botonEliminar=document.createElement("button");
        botonEliminar.textContent="Eliminar";
        botonEliminar.onclick=()=>eliminarProducto(p.nombre,p.categoria);
        item.appendChild(botonEliminar);
        lista.appendChild(item);
    });

    const total=productos.reduce((sum,p)=>sum+p.vendidos*p.precio,0);
    document.getElementById("ingresoTotal").textContent=`Ingreso total: ${formatoDinero(total)}`;
}

function eliminarProducto(nombre,categoria){
    const index=productos.findIndex(p=>p.nombre===nombre && p.categoria===categoria);
    if(index>=0 && confirm(`Eliminar ${productos[index].nombre}?`)){
        productos.splice(index,1);
        mostrarProductos();
        guardarProductos();
        mostrarAlerta("Producto eliminado correctamente");
    }
}

function guardarProductos(){localStorage.setItem("productos",JSON.stringify(productos));}
function cargarProductos(){const datos=localStorage.getItem("productos");if(datos){productos=JSON.parse(datos);mostrarProductos();}}
cargarProductos();

// ---------- PRODUCCIÓN ----------
let produccionDiaria={};
let metasDiarias={};

function registrarProduccion(){
    const fecha=document.getElementById("fechaProduccion").value;
    const cantidad=parseInt(document.getElementById("cantidadProduccion").value);
    const meta=parseInt(document.getElementById("metaProduccion").value);

    if(!fecha || isNaN(cantidad)||cantidad<=0||isNaN(meta)||meta<=0){
        document.getElementById("mensajeProduccion").textContent="Completa todos los campos correctamente";
        document.getElementById("mensajeProduccion").style.color="red";
        return;
    }

    metasDiarias[fecha]=meta;
    if(!produccionDiaria[fecha]) produccionDiaria[fecha]=0;
    produccionDiaria[fecha]+=cantidad;

    document.getElementById("mensajeProduccion").textContent=
        `Producción registrada: ${produccionDiaria[fecha]} remeras en ${fecha} (Meta: ${meta})`;
    document.getElementById("mensajeProduccion").style.color="green";

    localStorage.setItem("produccionDiaria",JSON.stringify(produccionDiaria));
    localStorage.setItem("metasDiarias",JSON.stringify(metasDiarias));

    if(produccionDiaria[fecha]>=metasDiarias[fecha]){
        celebrarMeta();
    }
}

function cargarProduccion(){
    const datosProd=localStorage.getItem("produccionDiaria");
    if(datosProd) produccionDiaria=JSON.parse(datosProd);
    const datosMeta=localStorage.getItem("metasDiarias");
    if(datosMeta) metasDiarias=JSON.parse(datosMeta);
}
cargarProduccion();

// ---------- ANIMACIÓN PERCHAS CONFETI ----------
function celebrarMeta(){
    const contenedor = document.getElementById("lluvia-perchas");

    for(let i=0;i<120;i++){
        const img = document.createElement("img");
        img.src = "img/percha.png";
        img.classList.add("percha");

        img.style.left = Math.random()*100 + "vw";
        img.style.animationDuration = (5 + Math.random()*4) + "s";
        img.style.transform = `rotate(${Math.random()*360}deg) scale(${0.7 + Math.random()*0.6})`;
        img.style.opacity = 0.7 + Math.random()*0.3;

        contenedor.appendChild(img);
        setTimeout(()=> img.remove(),9000);
    }

    mostrarAlerta("¡Meta alcanzada! 🎉","success");
}

// ---------- LOGIN BETA ----------
const USUARIO_CORRECTO = "meliylu";
const CLAVE_CORRECTA = "1234";

function verificarLogin(){
    const user = document.getElementById("usuario").value;
    const pass = document.getElementById("clave").value;

    if(user === USUARIO_CORRECTO && pass === CLAVE_CORRECTA){
        document.getElementById("login").style.display = "none";
        document.getElementById("contenidoApp").style.display = "block";
    }else{
        document.getElementById("errorLogin").textContent = "Usuario o contraseña incorrectos";
    }
}
