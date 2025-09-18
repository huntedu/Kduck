import json
import os
import time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options
import yt_dlp
from dotenv import load_dotenv

load_dotenv()

USERNAME = os.getenv("INSTAGRAM_USERNAME")
PASSWORD = os.getenv("INSTAGRAM_PASSWORD")
FFMPEG_PATH = r"C:\ffmpeg\bin\ffmpeg.exe"
ACCOUNTS_FILE = "instagram_accounts.json"
SCROLL_PAUSE = 3  # 스크롤 대기 시간

# Selenium 설정
chrome_options = Options()
chrome_options.add_argument("--disable-gpu")
chrome_options.add_argument("--no-sandbox")
chrome_options.add_argument("--start-maximized")  # 화면 최대화
chrome_options.add_argument("--disable-notifications")  # 알림 끄기

driver = webdriver.Chrome(options=chrome_options)

# Instagram 로그인
driver.get("https://www.instagram.com/accounts/login/")
time.sleep(2)

driver.find_element(By.NAME, "username").send_keys(USERNAME)
driver.find_element(By.NAME, "password").send_keys(PASSWORD)
driver.find_element(By.XPATH, "//button[@type='submit']").click()
time.sleep(5)

# 로그인 후 쿠키 추출
cookies = driver.get_cookies()
cookie_str = "; ".join([f"{c['name']}={c['value']}" for c in cookies])

# 계정 정보 읽기
with open(ACCOUNTS_FILE, "r", encoding="utf-8") as f:
    accounts = json.load(f)["account_urls"]

# status: true 계정만 처리
active_accounts = [acc for acc in accounts if acc["status"]]

for account in active_accounts:
    url = account["url"]
    group = account["group"]

    os.makedirs(group, exist_ok=True)
    urls_file = os.path.join(group, f"{group}_reel_ids.json")

    if os.path.exists(urls_file):
        with open(urls_file, "r", encoding="utf-8") as f:
            reel_ids = set(json.load(f))
    else:
        reel_ids = set()

    driver.get(url.rstrip("/") + "/reels/")
    time.sleep(5)

    last_height = driver.execute_script("return document.body.scrollHeight")

    while True:
        a_tags = driver.find_elements(By.TAG_NAME, "a")
        new_found = False

        for a in a_tags:
            href = a.get_attribute("href")
            if href and "/reel/" in href:
                reel_id = href.split("/reel/")[-1].rstrip("/")
                if reel_id not in reel_ids:
                    reel_ids.add(reel_id)
                    new_found = True

        if not new_found:
            break

        driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
        time.sleep(SCROLL_PAUSE)
        new_height = driver.execute_script("return document.body.scrollHeight")
        if new_height == last_height:
            break
        last_height = new_height

    # reel_ids.json 저장
    with open(urls_file, "w", encoding="utf-8") as f:
        json.dump(list(reel_ids), f, ensure_ascii=False, indent=2)

    print(f"[{group}] {len(reel_ids)} reels found and saved.")

    # 동영상 다운로드
    order = 1
    total = len(reel_ids)
    for reel_id in reel_ids:
        output_file = os.path.join(group, f"{reel_id}.mp4")
        if os.path.exists(output_file):
            print(f"({order}/{total}) Skipping existing file: {output_file}")
            order += 1
            continue

        REEL_URL = f"https://www.instagram.com/reel/{reel_id}/"

        ydl_opts = {
            "ffmpeg_location": FFMPEG_PATH,
            "outtmpl": output_file,
            "format": "bestvideo+bestaudio/best",
            "merge_output_format": "mp4",
            "quiet": True,
            "http_headers": {
                "Cookie": cookie_str,
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
            },
        }

        try:
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                ydl.download([REEL_URL])
            print(f"({order}/{total}) Downloaded: {output_file}")
        except Exception as e:
            print(f"({order}/{total}) Failed to download {REEL_URL}: {e}")

        order += 1

driver.quit()
