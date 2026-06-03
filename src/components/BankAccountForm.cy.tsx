import { MemoryRouter } from "react-router-dom";
import BankAccountForm from "./BankAccountForm";

describe("BankAccountForm", () => {
  const userId = "test-user-id";

  it("renders all input fields and a disabled submit button initially", () => {
    const createBankAccount = cy.stub();
    cy.mount(
      <MemoryRouter>
        <BankAccountForm userId={userId} createBankAccount={createBankAccount} />
      </MemoryRouter>
    );

    cy.get("[data-test=bankaccount-bankName-input]").should("exist");
    cy.get("[data-test=bankaccount-routingNumber-input]").should("exist");
    cy.get("[data-test=bankaccount-accountNumber-input]").should("exist");
    cy.get("[data-test=bankaccount-submit]").should("be.disabled");
  });

  it("shows validation error when bank name is too short", () => {
    const createBankAccount = cy.stub();
    cy.mount(
      <MemoryRouter>
        <BankAccountForm userId={userId} createBankAccount={createBankAccount} />
      </MemoryRouter>
    );

    cy.get("#bankaccount-bankName-input").type("AB").blur();
    cy.contains("Must contain at least 5 characters").should("be.visible");
    cy.get("[data-test=bankaccount-submit]").should("be.disabled");
  });

  it("shows validation error for invalid routing number", () => {
    const createBankAccount = cy.stub();
    cy.mount(
      <MemoryRouter>
        <BankAccountForm userId={userId} createBankAccount={createBankAccount} />
      </MemoryRouter>
    );

    cy.get("#bankaccount-routingNumber-input").type("12345").blur();
    cy.contains("Must contain a valid routing number").should("be.visible");
  });

  it("shows validation error for invalid account number", () => {
    const createBankAccount = cy.stub();
    cy.mount(
      <MemoryRouter>
        <BankAccountForm userId={userId} createBankAccount={createBankAccount} />
      </MemoryRouter>
    );

    cy.get("#bankaccount-accountNumber-input").type("1234").blur();
    cy.contains("Must contain at least 9 digits").should("be.visible");
  });

  it("enables submit and calls createBankAccount with valid input", () => {
    const createBankAccount = cy.stub().as("createBankAccount");
    cy.mount(
      <MemoryRouter>
        <BankAccountForm userId={userId} createBankAccount={createBankAccount} />
      </MemoryRouter>
    );

    cy.get("#bankaccount-bankName-input").type("Test Bank");
    cy.get("#bankaccount-routingNumber-input").type("123456789");
    cy.get("#bankaccount-accountNumber-input").type("987654321");

    cy.get("[data-test=bankaccount-submit]").should("not.be.disabled").click();

    cy.get("@createBankAccount").should("have.been.calledOnce").and("have.been.calledWithMatch", {
      userId,
      bankName: "Test Bank",
      routingNumber: "123456789",
      accountNumber: "987654321",
    });
  });
});
