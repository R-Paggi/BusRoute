import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Limpando dados existentes...");
  await prisma.ticket.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.busPosition.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.lineStop.deleteMany();
  await prisma.stop.deleteMany();
  await prisma.line.deleteMany();
  await prisma.user.deleteMany();

  console.log("Criando pontos de ônibus...");
  const stopsData = [
    { name: "Terminal Central", neighborhood: "Centro", lat: -25.4284, lng: -49.2733 },
    { name: "Praça da Matriz", neighborhood: "Centro", lat: -25.4300, lng: -49.2700 },
    { name: "Shopping Norte", neighborhood: "Bairro Norte", lat: -25.4100, lng: -49.2600 },
    { name: "Universidade Federal", neighborhood: "Bairro Norte", lat: -25.4050, lng: -49.2550 },
    { name: "Hospital Regional", neighborhood: "Bairro Sul", lat: -25.4500, lng: -49.2800 },
    { name: "Terminal Sul", neighborhood: "Bairro Sul", lat: -25.4600, lng: -49.2850 },
    { name: "Vila Industrial", neighborhood: "Zona Leste", lat: -25.4200, lng: -49.2400 },
    { name: "Parque das Águas", neighborhood: "Zona Leste", lat: -25.4150, lng: -49.2350 },
  ];

  const stops = await Promise.all(
    stopsData.map((s) => prisma.stop.create({ data: s }))
  );

  const stopByName = (name: string) => stops.find((s) => s.name === name)!;

  console.log("Criando linhas...");
  const line101 = await prisma.line.create({
    data: {
      code: "T-101",
      name: "Terminal Central - Bairro Norte",
      agency: "Viação Urbana Ltda",
      accessible: true,
      price: 4.9,
    },
  });

  const line202 = await prisma.line.create({
    data: {
      code: "T-202",
      name: "Terminal Central - Bairro Sul",
      agency: "Expresso Metropolitano",
      accessible: false,
      price: 4.9,
    },
  });

  const line303 = await prisma.line.create({
    data: {
      code: "T-303",
      name: "Terminal Central - Zona Leste",
      agency: "Viação Urbana Ltda",
      accessible: true,
      price: 5.5,
    },
  });

  console.log("Associando pontos às linhas (itinerário em ordem)...");
  const line101Stops = ["Terminal Central", "Praça da Matriz", "Shopping Norte", "Universidade Federal"];
  const line202Stops = ["Terminal Central", "Praça da Matriz", "Hospital Regional", "Terminal Sul"];
  const line303Stops = ["Terminal Central", "Vila Industrial", "Parque das Águas"];

  for (const [lineId, stopNames] of [
    [line101.id, line101Stops],
    [line202.id, line202Stops],
    [line303.id, line303Stops],
  ] as [string, string[]][]) {
    await Promise.all(
      stopNames.map((name, index) =>
        prisma.lineStop.create({
          data: { lineId, stopId: stopByName(name).id, order: index },
        })
      )
    );
  }

  console.log("Criando horários (padrão GTFS simplificado)...");
  const departureTimes = ["06:00", "06:30", "07:00", "07:30", "12:00", "17:00", "18:00", "19:00"];
  for (const line of [line101, line202, line303]) {
    for (const time of departureTimes) {
      await prisma.schedule.create({
        data: { lineId: line.id, direction: "ida", departureTime: time },
      });
    }
  }

  console.log("Criando posições iniciais de GPS (simuladas)...");
  await prisma.busPosition.create({
    data: { lineId: line101.id, lat: -25.420, lng: -49.265 },
  });
  await prisma.busPosition.create({
    data: { lineId: line202.id, lat: -25.440, lng: -49.278 },
  });
  await prisma.busPosition.create({
    data: { lineId: line303.id, lat: -25.418, lng: -49.250 },
  });

  console.log("Criando usuário de demonstração...");
  const bcrypt = await import("bcryptjs");
  await prisma.user.create({
    data: {
      name: "Usuário Demo",
      email: "demo@busroute.com",
      passwordHash: await bcrypt.hash("123456", 10),
      role: "PASSAGEIRO",
    },
  });

  console.log("Seed concluído com sucesso!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
