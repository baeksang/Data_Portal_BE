## Node.js 환경 설정

이 프로젝트는 **nvm (Node Version Manager)** 으로 Node.js 버전을 관리합니다.

### 1️⃣ Node 버전
이 프로젝트에서 사용 중인 Node.js 버전은 `.nvmrc` 파일에 정의되어 있습니다.

```bash
cat .nvmrc

# 예: v20.17.0
```

### 2️⃣ nvm 설치 (최초 1회)

nvm이 설치되어 있지 않다면 다음 명령으로 설치합니다.

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash

source ~/.bashrc  # 또는 zsh를 사용하는 경우 source ~/.zshrc
```

> 설치 후 `nvm --version` 으로 정상 설치 여부를 확인하세요.

### 3️⃣ 프로젝트 버전 적용

프로젝트 디렉토리로 이동한 후 다음 명령을 실행합니다.

```bash
nvm use  # 해당 버전 활성화
```
> Node.js 버전이 자동으로 `.nvmrc` 값에 맞춰 전환됩니다.
 
`.nvmrc`에 지정된 버전이 설치되어 있지 않다면 아래처럼 자동 설치할 수 있습니다.

```bash
nvm install  # .nvmrc에 정의된 버전 자동 설치
```


### 4️⃣ 자동 전환 설정 (선택 사항)

매번 nvm use를 입력하지 않으려면, 터미널 시작 시 자동으로 버전을 적용하도록 설정할 수 있습니다.

Bash/Zsh 설정 예시 (`~/.bashrc` 또는 `~/.zshrc` 에 추가)

```bash
autoload -U add-zsh-hook

load-nvmrc() {
  local nvmrc_path
  nvmrc_path="$(nvm_find_nvmrc 2>/dev/null)"
  if [ -n "$nvmrc_path" ]; then
    nvm use --silent >/dev/null
  else
    nvm use default --silent >/dev/null
  fi
}

add-zsh-hook chpwd load-nvmrc
load-nvmrc
```

> 이제 디렉토리를 이동할 때마다 .nvmrc가 자동 감지되어 버전이 전환됩니다.

### 🧰 추가 권장 사항

- `package.json`의 engines 필드에 Node 버전을 명시하세요.

```json
"engines": {
  "node": ">=20.17.0 <21"
}
```
- CI 환경 (GitHub Actions 등)에서도 `.nvmrc`를 그대로 읽어 동일 버전을 사용하도록 설정할 수 있습니다.

