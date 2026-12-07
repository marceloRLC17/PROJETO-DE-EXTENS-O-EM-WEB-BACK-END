import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { Simulate } from "react-dom/test-utils";
import axios from "axios";
import App from "./app";

jest.mock("axios");

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let container;
let root;

beforeEach(() => {
  Element.prototype.scrollIntoView = jest.fn();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  axios.get.mockResolvedValue({
    data: [
      { _id: "1", name: "Clube de Leitura", description: "Livros", school: "Escola A", category: "Leitura", status: "Planejado" },
      { _id: "2", name: "Horta Escolar", description: "Cultivo", school: "Escola B", category: "Ciências", status: "Em andamento" },
      { _id: "3", name: "Projeto antigo", description: "Anterior", community: "Comunidade" },
    ],
  });
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  delete Element.prototype.scrollIntoView;
  jest.clearAllMocks();
});

function change(selector, value) {
  act(() => Simulate.change(container.querySelector(selector), { target: { value } }));
}

test("combina filtros dinamicamente e mantém projetos antigos na lista geral", async () => {
  await act(async () => root.render(<App />));
  expect(container.textContent).toContain("Projeto antigo");

  change('input[type="search"]', "CLUBE");
  expect(container.textContent).toContain("Clube de Leitura");
  expect(container.textContent).not.toContain("Horta Escolar");
  expect(container.textContent).not.toContain("Projeto antigo");

  const filters = container.querySelectorAll("#projectList select");
  act(() => Simulate.change(filters[0], { target: { value: "Escola B" } }));
  expect(container.textContent).toContain("Nenhum projeto encontrado");
  act(() => Simulate.change(filters[0], { target: { value: "Escola A" } }));
  act(() => Simulate.change(filters[1], { target: { value: "Leitura" } }));
  act(() => Simulate.change(filters[2], { target: { value: "Planejado" } }));
  expect(container.textContent).toContain("Clube de Leitura");
  act(() => Simulate.change(filters[2], { target: { value: "Concluído" } }));
  expect(container.textContent).toContain("Nenhum projeto encontrado");
});

test("atualiza as opções e a lista ao adicionar um projeto escolar", async () => {
  axios.post.mockResolvedValue({ data: "4" });
  await act(async () => root.render(<App />));
  const form = container.querySelector("#addProject form");
  for (const [name, value] of Object.entries({
    name: "Oficina de Artes",
    school: "Escola C",
    category: "Arte",
    description: "Pintura",
  })) {
    act(() => Simulate.change(form.elements[name], { target: { name, value } }));
  }
  await act(async () => Simulate.submit(form));
  expect(axios.post).toHaveBeenCalledWith(
    "http://localhost:5000/projects",
    expect.objectContaining({ school: "Escola C", category: "Arte", status: "Planejado" })
  );
  const schoolSelect = container.querySelector("#projectList select");
  expect([...schoolSelect.options].map((option) => option.value)).toContain("Escola C");
  act(() => Simulate.change(schoolSelect, { target: { value: "Escola C" } }));
  expect(container.textContent).toContain("Oficina de Artes");
  expect(container.textContent).not.toContain("Horta Escolar");
});

test("mostra os dados reais do projeto na tela de detalhes e permite voltar", async () => {
  await act(async () => root.render(<App />));
  const detailsButton = [...container.querySelectorAll("button")].find((button) => button.textContent === "Ver detalhes");
  act(() => Simulate.click(detailsButton));
  const details = container.querySelector(".details-page");
  expect(details.textContent).toContain("Clube de Leitura");
  expect(details.textContent).toContain("Escola A");
  expect(details.textContent).toContain("Planejado");
  act(() => Simulate.click(details.querySelector(".back-button")));
  expect(container.querySelector(".details-page")).toBeNull();
  expect(container.querySelector("#projectList").hidden).toBe(false);
});

test("informa falha ao carregar projetos em vez de mostrar uma lista vazia", async () => {
  const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
  axios.get.mockRejectedValueOnce(new Error("Sem conexão"));
  await act(async () => root.render(<App />));
  expect(container.querySelector('[role="alert"]').textContent).toContain("Não foi possível carregar");
  expect(container.textContent).not.toContain("Nenhum projeto foi adicionado ainda");
  consoleError.mockRestore();
});
