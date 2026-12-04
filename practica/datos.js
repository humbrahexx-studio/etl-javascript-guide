// Datos de ejemplo (simulados) — tres fuentes con problemas reales de calidad
const FUENTES = {
  tiendaCSV: `id,fecha,cliente,producto,cantidad,precio,region
T-1001,08/06/2026,Fernanda Rocha,Mouse Gamer,1,650,Sur
T-1002,Nov 15 2026,  María Fernández ,SSD 1TB,2,1399 MXN, NORTE 
T-1003,2026-04-22,luis hernández,hub usb-c,1,"$549.00",CTR
T-1004,01/09/2026,CARLOS RUIZ,teclado mecánico,1,1250,sur
T-1005,Feb 8 2026,luis hernández,SSD 1TB,2,1399 MXN,norte
T-1006,2026-07-15,Fernanda Rocha,hub usb-c,2,"$549.00",occidente
T-1007,22/12/2026,diego martínez,laptop,2,15999,Occ
T-1008,May 1 2026,Paola Salinas,audífonos,2,899 MXN,norte
T-1009,2026-10-08,SOFÍA GARZA,monitor 27",1,"$5,499.00",centro
T-1010,15/03/2026,jorge alanis,audífonos,2,899,centro
T-1011,Ago 22 2026,SOFÍA GARZA,Mouse Gamer,1,650 MXN, NORTE 
T-1012,2026-01-01,pedro sánchez,Webcam HD,2,"$1,099.00",Occ
T-1013,08/06/2026,ana lópez,audífonos,tres,899,Centro
T-1014,Nov 15 2026,SOFÍA GARZA,hub usb-c,1,549 MXN, NORTE 
T-1015,2026-04-22,Paola Salinas,hub usb-c,3,"$549.00",Occ
T-1016,01/09/2026,jorge alanis,Webcam HD,2,N/A, NORTE 
T-1017,Feb 8 2026,jorge alanis,teclado mecánico,1,1250 MXN,Sur
T-1018,2026-07-15,jorge alanis,Mouse Gamer,2,"$650.00", NORTE 
T-1019,22/12/2026,diego martínez,laptop,3,15999,centro
T-1020,May 1 2026,pedro sánchez,monitor 27",3,5499 MXN,sur
T-1004,01/09/2026,CARLOS RUIZ,teclado mecánico,1,1250,sur`,
  apiJSON: [
    {
      "order_id": "W-2001",
      "created_at": "Sep 1 2026",
      "customer": {
        "name": "Fernanda Rocha"
      },
      "item": "audífonos",
      "qty": 1,
      "unit_price": "$899.00",
      "zone": "Occ"
    },
    {
      "order_id": "W-2002",
      "created_at": "2026-02-08",
      "customer": {
        "name": "Valeria Cantú"
      },
      "item": "monitor 27\"",
      "qty": 2,
      "unit_price": "5499 MXN",
      "zone": "Nte"
    },
    {
      "order_id": "W-2003",
      "created_at": "15/07/2026",
      "customer": {
        "name": "SOFÍA GARZA"
      },
      "item": "Silla ergonómica",
      "qty": 1,
      "unit_price": 3899,
      "zone": "occidente"
    },
    {
      "order_id": "W-2004",
      "created_at": "Dic 22 2026",
      "customer": {
        "name": ""
      },
      "item": "SSD 1TB",
      "qty": 1,
      "unit_price": "$1,399.00",
      "zone": "norte"
    },
    {
      "order_id": null,
      "created_at": "2026-05-01",
      "customer": {
        "name": "Paola Salinas"
      },
      "item": "SSD 1TB",
      "qty": 1,
      "unit_price": "1399 MXN",
      "zone": "centro"
    },
    {
      "order_id": "W-2006",
      "created_at": "08/10/2026",
      "customer": {
        "name": "Lucía Torres"
      },
      "item": "laptop",
      "qty": 1,
      "unit_price": 15999,
      "zone": "sur"
    },
    {
      "order_id": "W-2007",
      "created_at": "Mar 15 2026",
      "customer": {
        "name": "Fernanda Rocha"
      },
      "item": "Router WiFi 6",
      "qty": 1,
      "unit_price": "$2,199.00",
      "zone": "sur"
    },
    {
      "order_id": "W-2008",
      "created_at": "2026-08-22",
      "customer": {
        "name": "SOFÍA GARZA"
      },
      "item": "Silla ergonómica",
      "qty": 4,
      "unit_price": "3899 MXN",
      "zone": "Nte"
    },
    {
      "order_id": "W-2009",
      "created_at": "01/01/2026",
      "customer": {
        "name": "  María Fernández "
      },
      "item": "audífonos",
      "qty": 2,
      "unit_price": 899,
      "zone": "occidente"
    },
    {
      "order_id": "W-2010",
      "created_at": "Jun 8 2026",
      "customer": {
        "name": "Lucía Torres"
      },
      "item": "hub usb-c",
      "qty": "2",
      "unit_price": "$549.00",
      "zone": "CTR"
    },
    {
      "order_id": "W-2011",
      "created_at": "2026-11-15",
      "customer": {
        "name": "SOFÍA GARZA"
      },
      "item": "Router WiFi 6",
      "qty": 1,
      "unit_price": "2199 MXN",
      "zone": "marte"
    },
    {
      "order_id": "W-2012",
      "created_at": "22/04/2026",
      "customer": {
        "name": "Valeria Cantú"
      },
      "item": "monitor 27\"",
      "qty": 4,
      "unit_price": 5499,
      "zone": " NORTE "
    },
    {
      "order_id": "W-2013",
      "created_at": "Sep 1 2026",
      "customer": {
        "name": "Paola Salinas"
      },
      "item": "teclado mecánico",
      "qty": 1,
      "unit_price": "$1,250.00",
      "zone": "Nte"
    },
    {
      "order_id": "W-2014",
      "created_at": "2026-02-08",
      "customer": {
        "name": "miguel ángel treviño"
      },
      "item": "monitor 27\"",
      "qty": 4,
      "unit_price": "5499 MXN",
      "zone": "Occ"
    },
    {
      "order_id": "W-2015",
      "created_at": "15/07/2026",
      "customer": {
        "name": "SOFÍA GARZA"
      },
      "item": "Mouse Gamer",
      "qty": 4,
      "unit_price": 650,
      "zone": "Occ"
    },
    {
      "order_id": "W-2016",
      "created_at": "Dic 22 2026",
      "customer": {
        "name": "Valeria Cantú"
      },
      "item": "Silla ergonómica",
      "qty": 1,
      "unit_price": "$3,899.00",
      "zone": "occidente"
    },
    {
      "order_id": "W-2017",
      "created_at": "2026-05-01",
      "customer": {
        "name": ""
      },
      "item": "teclado mecánico",
      "qty": 1,
      "unit_price": "1250 MXN",
      "zone": "occidente"
    },
    {
      "order_id": "W-2018",
      "created_at": "08/10/2026",
      "customer": {
        "name": "miguel ángel treviño"
      },
      "item": "audífonos",
      "qty": 1,
      "unit_price": 899,
      "zone": " NORTE "
    },
    {
      "order_id": "W-2003",
      "created_at": "15/07/2026",
      "customer": {
        "name": "SOFÍA GARZA"
      },
      "item": "Silla ergonómica",
      "qty": 1,
      "unit_price": 3899,
      "zone": "occidente"
    }
  ],
  appLOG: `[15/03/2026] VENTA id=A-3001 cliente="SOFÍA GARZA" producto="audífonos" cant=1 precio=899 region=Centro
[Ago 22 2026] VENTA id=A-3002 cliente="Fernanda Rocha" producto="teclado mecánico" cant=3 precio=$1,250.00 region=Sur
[2026-01-01] VENTA id=A-3003 cliente="miguel ángel treviño" producto="hub usb-c" cant=1 precio=549 region=occidente
[08/06/2026] VENTA id=A-3004 cliente="Paola Salinas" producto="Mouse Gamer" cant=3 precio=$650.00 region=Sur
[ayer] VENTA id=A-3005 cliente="luis hernández" producto="hub usb-c" cant=1 precio=549 region=Nte
[2026-04-22] VENTA id=A-3006 cliente="miguel ángel treviño" producto="Webcam HD" cant=1 precio=$1,099.00 region=occidente
[01/09/2026] VENTA id=A-3007 cliente="ana lópez" producto="hub usb-c" cant=3 precio=549 region=centro
[Feb 8 2026] VENTA id=A-3008 cliente="ana lópez" producto="Silla ergonómica" cant=1 precio=$3,899.00 region=centro
[2026-07-15] VENTA id=A-3009 cliente="jorge alanis" producto="audífonos" cant=1 precio=899 region=sur
[ERROR] timeout al sincronizar dispositivo #A7
[22/12/2026] VENTA id=A-3010 cliente="CARLOS RUIZ" producto="Router WiFi 6" cant=1 precio=$2,199.00 region=Centro
[May 1 2026] VENTA id=A-3011 cliente="miguel ángel treviño" producto="Mouse Gamer" cant=3 precio=650 region=Nte
[2026-10-08] VENTA id=A-3012 cliente="anónimo" producto="monitor 27"" cant=2 precio=$5,499.00 region=occidente
[15/03/2026] VENTA id=A-3013 cliente="Lucía Torres" producto="monitor 27"" cant=3 precio=5499 region=Occ
[Ago 22 2026] VENTA id=A-3014 cliente="jorge alanis" producto="laptop" cant=3 precio=$15,999.00 region=sur
[2026-01-01] VENTA id=A-3015 cliente="SOFÍA GARZA" producto="audífonos" cant=3 precio=899 region=centro
[08/06/2026] VENTA id=A-3016 cliente="Valeria Cantú" producto="Silla ergonómica" cant=2 precio=$3,899.00 region=NORTE`
};
