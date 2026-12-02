package org.example;

import java.util.Map;

public class AiContractCheck {
    public static void main(String[] args) {
        assert Main.json("\"\\\n\r\t\u0001").equals("\"\\\"\\\\\\n\\r\\t\\u0001\"");
        assert AiContract.instructions("grade","Dutch").contains("provisional");
        assert AiContract.instructions("program","English").contains("EXACT excerpt");
        System.out.println(AiContract.encode(Map.of("program",AiContract.schema("program"),"grade",AiContract.schema("grade"),"tutor",AiContract.schema("tutor"),"format",AiContract.format("program"))));
    }
}
