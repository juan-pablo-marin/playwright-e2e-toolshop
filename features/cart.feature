@ui @cart
Feature: Shopping cart
  As a shopper
  I want to manage the products in my cart
  So that I pay for exactly what I need

  @smoke
  Scenario Outline: Add a product to the cart
    Given I open the product page of "<product>"
    When I add <quantity> units to the cart
    Then I see the confirmation "Product added to shopping cart."
    And the cart badge shows <quantity>
    And the cart line for "<product>" costs <quantity> times the unit price

    Examples:
      | product            | quantity |
      | Claw Hammer        | 1        |
      | Combination Pliers | 3        |

  Scenario: Remove the only product from the cart
    Given my cart already contains 2 units of "Claw Hammer"
    When I remove "Claw Hammer" from the cart
    Then I see the message "The cart is empty. Nothing to display."
