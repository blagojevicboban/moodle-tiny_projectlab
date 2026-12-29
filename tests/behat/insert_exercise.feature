@editor @editor_tiny @tiny @tiny_projectlab @javascript
Feature: Insert a ProjectLab exercise using TinyMCE
  In order to add interactive UML and project management exercises to course pages
  As a teacher
  I need to open the ProjectLab TinyMCE dialog and see grouped presets and team work key

  Background:
    Given the following "courses" exist:
      | fullname | shortname |
      | Course 1 | C1        |
    And the following "users" exist:
      | username | firstname | lastname | email                |
      | teacher1 | Teacher   | One      | teacher1@example.com |
    And the following "course enrolments" exist:
      | user     | course | role           |
      | teacher1 | C1     | editingteacher |

  Scenario: Teacher opens the ProjectLab TinyMCE dialog on a page form
    Given I log in as "teacher1"
    And I am on "Course 1" course homepage with editing mode on
    When I add a "page" activity to course "Course 1" section "1"
    And I click on the "Insert a ProjectLab diagram" button for the "Page content" TinyMCE editor
    Then ".tiny-projectlab-dialog" "css_element" should be visible
    And "#tiny-projectlab-preset optgroup" "css_element" should exist
    And "#tiny-projectlab-team" "css_element" should exist

