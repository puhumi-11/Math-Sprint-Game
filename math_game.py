import random
import sys
import time


def ask_with_timeout(prompt, timeout_seconds):
    if not sys.stdin.isatty():
        return input(prompt)

    print(prompt, end="", flush=True)
    deadline = time.monotonic() + timeout_seconds
    answer = []

    if sys.platform == "win32":
        import msvcrt

        while time.monotonic() < deadline:
            if not msvcrt.kbhit():
                time.sleep(0.03)
                continue

            char = msvcrt.getwch()
            if char in {"\r", "\n"}:
                print()
                return "".join(answer)
            if char == "\b":
                if answer:
                    answer.pop()
                    print("\b \b", end="", flush=True)
                continue
            if char in {"\x00", "\xe0"}:
                msvcrt.getwch()
                continue

            answer.append(char)
            print(char, end="", flush=True)

        return None

    import select

    while time.monotonic() < deadline:
        remaining = max(0, deadline - time.monotonic())
        readable, _, _ = select.select([sys.stdin], [], [], remaining)
        if readable:
            return sys.stdin.readline()

    return None


def read_int(prompt, default, minimum=None, maximum=None):
    raw = input(f"{prompt} [{default}]: ").strip()
    if not raw:
        return default

    try:
        value = int(raw)
    except ValueError:
        print(f"Using default: {default}")
        return default

    if minimum is not None and value < minimum:
        print(f"Using minimum: {minimum}")
        return minimum
    if maximum is not None and value > maximum:
        print(f"Using maximum: {maximum}")
        return maximum
    return value


def make_question(max_number):
    left = random.randint(0, max_number)
    right = random.randint(0, max_number)
    operator = random.choice(["+", "-"])

    if operator == "+":
        answer = left + right
    else:
        if right > left:
            left, right = right, left
        answer = left - right

    return f"{left} {operator} {right}", answer


def play_game():
    print("Math Sprint")
    print("Answer as many addition and subtraction questions as you can.")
    print()

    total_seconds = read_int("Game time in seconds", default=60, minimum=10)
    question_seconds = read_int("Seconds per question", default=10, minimum=3)
    max_number = read_int("Largest number to use", default=20, minimum=5)

    score = 0
    attempted = 0
    correct = 0
    wrong = 0
    skipped = 0
    end_time = time.monotonic() + total_seconds

    print()
    print("Ready? Go!")

    while True:
        remaining_game_time = end_time - time.monotonic()
        if remaining_game_time <= 0:
            break

        question, answer = make_question(max_number)
        time_limit = min(question_seconds, remaining_game_time)
        print(f"\nTime left: {int(remaining_game_time)}s")

        user_answer = ask_with_timeout(
            f"{question} = ",
            timeout_seconds=time_limit,
        )

        if user_answer is None:
            print("\nTime's up for that question.")
            skipped += 1
            attempted += 1
            continue

        user_answer = user_answer.strip()
        if user_answer.lower() in {"q", "quit", "exit"}:
            print("Ending early.")
            break

        attempted += 1
        try:
            numeric_answer = int(user_answer)
        except ValueError:
            print(f"That was not a number. Correct answer: {answer}")
            wrong += 1
            continue

        if numeric_answer == answer:
            print("Correct!")
            score += 10
            correct += 1
        else:
            print(f"Not quite. Correct answer: {answer}")
            wrong += 1

    accuracy = (correct / attempted * 100) if attempted else 0

    print("\nGame Over")
    print(f"Score: {score}")
    print(f"Questions attempted: {attempted}")
    print(f"Correct: {correct}")
    print(f"Wrong: {wrong}")
    print(f"Skipped: {skipped}")
    print(f"Accuracy: {accuracy:.1f}%")


if __name__ == "__main__":
    play_game()
