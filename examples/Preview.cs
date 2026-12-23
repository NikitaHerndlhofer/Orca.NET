using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace CSharpPreview;

/// <summary>A small sample for checking C# highlighting in Orca.</summary>
public sealed class Greeter
{
    private readonly List<string> names = ["Orca", "C#"];

    public async Task<string> GreetAsync(Person person)
    {
        // Interpolation, verbatim paths and a raw multiline string.
        await Task.Delay(10);
        var path = @"C:\workspace\sources";
        var json = """
            {"language": "C#", "enabled": true}
            """;
        Console.WriteLine($"{path}: {json}");
        return person.Name switch
        {
            "" => "Hello!",
            var name => $"Hello {name}, from {names[0]}!"
        };
    }
}

public record Person(string Name);
