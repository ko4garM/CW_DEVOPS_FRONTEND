import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { api } from "./api/client";

vi.mock("./api/client", () => ({
  api: {
    checkHealth: vi.fn(),
    getExperiments: vi.fn(),
    createExperiment: vi.fn(),
    deleteExperiment: vi.fn(),
    getExperiment: vi.fn(),
    getResults: vi.fn(),
    createResult: vi.fn(),
    compareExperiment: vi.fn(),
  },
}));

const mockExperiment = {
  id: 1,
  name: "Сравнение алгоритмов",
  description: "Тестовый эксперимент",
  created_at: "2026-12-01T10:00:00Z",
  updated_at: "2026-12-01T10:00:00Z",
};

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();

    vi.mocked(api.checkHealth).mockResolvedValue({
      status: "ok",
      service: "experiment-comparator",
    });

    vi.mocked(api.getExperiments).mockResolvedValue([mockExperiment]);
  });

  afterEach(() => {
    cleanup();
  });

  it("отображает главную страницу после подключения", async () => {
    render(<App />);

    expect(
      await screen.findByRole("heading", {
        name: "Обзор экспериментов",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("Сервер доступен")).toBeInTheDocument();
    expect(api.checkHealth).toHaveBeenCalled();
  });

  it("отображает список полученных экспериментов", async () => {
    render(<App />);

    expect(await screen.findByText("Сравнение алгоритмов")).toBeInTheDocument();

    expect(api.getExperiments).toHaveBeenCalled();
    expect(screen.getByText("Тестовый эксперимент")).toBeInTheDocument();
  });

  it("отображает ошибку при неудачном подключении", async () => {
    vi.mocked(api.checkHealth).mockRejectedValue(
      new Error("Сервер недоступен"),
    );

    render(<App />);

    expect(await screen.findByText("Сервер недоступен")).toBeInTheDocument();

    expect(screen.getByText("Нет соединения")).toBeInTheDocument();
  });

  it("создаёт эксперимент с введёнными данными", async () => {
    const user = userEvent.setup();

    vi.mocked(api.createExperiment).mockResolvedValue(mockExperiment);

    render(<App />);

    await screen.findByText("Сервер доступен");

    await user.click(
      screen.getByRole("button", { name: /Новый эксперимент/i }),
    );

    await user.type(
      screen.getByLabelText("Название эксперимента *"),
      "Новый тест",
    );

    await user.type(
      screen.getByLabelText("Описание"),
      "Описание нового эксперимента",
    );

    await user.click(screen.getByRole("button", { name: "Создать" }));

    await waitFor(() => {
      expect(api.createExperiment).toHaveBeenCalledWith({
        name: "Новый тест",
        description: "Описание нового эксперимента",
      });
    });

    expect(
      screen.queryByRole("heading", { name: "Создать эксперимент" }),
    ).not.toBeInTheDocument();
  });
});
