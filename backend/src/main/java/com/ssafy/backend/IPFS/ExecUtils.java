package com.ssafy.backend.IPFS;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

/** ipfs-car CLI 호출 유틸 */
public class ExecUtils {

  private static String resolveNpxBinary() {
    String override = System.getenv("NPX_PATH");
    if (override != null && !override.isBlank()) return override;

    boolean isWin = System.getProperty("os.name").toLowerCase().contains("win");
    if (isWin) {
      String defaultPath = "C:\\\\Program Files\\\\nodejs\\\\npx.cmd";
      if (Files.exists(Path.of(defaultPath))) return defaultPath;
      return "npx.cmd";
    } else {
      return "npx";
    }
  }

  /** 외부 명령 실행하고 stdout 전체 반환 (비정상 종료시 예외) */
  public static String runAndGetStdout(List<String> cmd, Path workDir) throws Exception {
    ProcessBuilder pb = new ProcessBuilder(cmd);
    if (workDir != null) pb.directory(workDir.toFile());
    pb.redirectErrorStream(true);
    Process p = pb.start();
    try (var in = new BufferedReader(new InputStreamReader(p.getInputStream(), StandardCharsets.UTF_8))) {
      String out = in.lines().collect(Collectors.joining("\n"));
      int code = p.waitFor();
      if (code != 0) {
        throw new RuntimeException("Command failed (" + code + "): " + String.join(" ", cmd) + "\n" + out);
      }
      return out.trim();
    }
  }

  /** npx ipfs-car pack 실행 → rootCid와 carPath/size 반환 */
  public static PackResult packWithIpfsCar(Path input, Path carOut) throws Exception {
    String npx = resolveNpxBinary();
    var cmd = List.of(npx, "--yes", "ipfs-car", "pack", input.toString(), "--output", carOut.toString());
    String stdout = runAndGetStdout(cmd, input.toFile().isDirectory() ? input : input.getParent());
    String[] lines = stdout.split("\\R");
    String rootCid = lines[lines.length - 1].trim();
    if (!rootCid.startsWith("baf")) {
      System.out.println("[ipfs-car pack stdout]\n" + stdout);
      throw new IllegalStateException("rootCid를 찾지 못함. stdout 확인 필요");
    }
    long size = Files.size(carOut);
    return new PackResult(rootCid, carOut, size);
  }

  /** npx ipfs-car hash 실행 → bagCid 반환 */
  public static String hashCar(Path carPath) throws Exception {
    String npx = resolveNpxBinary();
    var cmd = List.of(npx, "--yes", "ipfs-car", "hash", carPath.toString());
    String stdout = runAndGetStdout(cmd, carPath.getParent());
    String[] lines = stdout.split("\\R");
    String bagCid = lines[lines.length - 1].trim();
    if (!bagCid.startsWith("bag")) {
      System.out.println("[ipfs-car hash stdout]\n" + stdout);
      throw new IllegalStateException("bagCid를 찾지 못함. stdout 확인 필요");
    }
    return bagCid;
  }

  /** 임시 디렉토리 재귀 삭제(실패 무시) */
  public static void deleteTreeQuietly(Path dir) {
    try {
      if (dir != null && Files.exists(dir)) {
        Files.walk(dir).sorted(Comparator.reverseOrder()).forEach(p -> {
          try { Files.deleteIfExists(p); } catch (Exception ignore) {}
        });
      }
    } catch (Exception ignore) {}
  }

  public record PackResult(String rootCid, Path carPath, long carSizeBytes) {}
}
