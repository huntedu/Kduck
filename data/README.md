1. [ffmpeg 다운로드](https://www.gyan.dev/ffmpeg/builds/ffmpeg-git-full.7z)

2. 압축풀어서 폴더명 ffmpeg로 바꾸고 C:\ 경로에 저장. (다른 경로에 설치 시, `FFMPEG_PATH` 변수 값 변경)

3. data 디렉토리에서 python 가상환경 구축
```bash
cd data
python -m venv venv
source venv/Scripts/activate
pip install -r requirements.txt
```

4. `.env` 파일 생성
```
INSTAGRAM_USERNAME={YOUR_IG_USERNAME}
INSTAGRAM_PASSWORD={YOUR_IG_PASSWORD}
``` 

5. instagram 디렉토리 이동 후, python 파일 실행
```bash
cd instagram
python instagram_crawling.py
```